import { google, youtube_v3 } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { createReadStream, statSync } from 'fs';
import { config } from '../config/index.js';
import { logger, logAPICall } from '../utils/logger.js';
import { withRetry } from '../utils/helpers.js';
import type { YouTubeUploadParams, YouTubeUploadResult, Result } from '../types/index.js';
import { ok, err } from '../types/index.js';

/**
 * YouTube Service for video upload using OAuth 2.0
 */
export class YouTubeService {
  private oauth2Client: OAuth2Client;
  private youtube: youtube_v3.Youtube;
  private accessToken: string | null = null;
  private tokenExpiresAt: number = 0;

  constructor() {
    this.oauth2Client = new OAuth2Client(config.env.YOUTUBE_CLIENT_ID, config.env.YOUTUBE_CLIENT_SECRET);

    // Set refresh token
    this.oauth2Client.setCredentials({
      refresh_token: config.env.YOUTUBE_REFRESH_TOKEN,
    });

    this.youtube = google.youtube({
      version: 'v3',
      auth: this.oauth2Client,
    });
  }

  /**
   * Refresh the access token if needed
   */
  private async ensureValidToken(): Promise<void> {
    const now = Date.now();

    // Refresh if token expires in less than 5 minutes
    if (!this.accessToken || this.tokenExpiresAt - now < 5 * 60 * 1000) {
      logger.debug('Refreshing YouTube access token');

      try {
        const { credentials } = await this.oauth2Client.refreshAccessToken();

        this.accessToken = credentials.access_token || null;
        this.tokenExpiresAt = credentials.expiry_date || now + 3600 * 1000;

        this.oauth2Client.setCredentials(credentials);

        logger.info('YouTube access token refreshed successfully');
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        throw new Error(`Failed to refresh access token: ${errorMessage}`);
      }
    }
  }

  /**
   * Upload a video to YouTube
   */
  async uploadVideo(params: YouTubeUploadParams): Promise<Result<YouTubeUploadResult>> {
    logAPICall('YouTube', 'uploadVideo', 'start', {
      title: params.title,
      privacyStatus: params.privacyStatus,
    });

    try {
      // Ensure valid access token
      await this.ensureValidToken();

      // Verify file exists and get size
      const fileStats = statSync(params.videoPath);
      const fileSizeMB = fileStats.size / (1024 * 1024);
      logger.info(`Uploading video: ${fileSizeMB.toFixed(2)} MB`);

      // Prepare metadata
      const requestBody: youtube_v3.Schema$Video = {
        snippet: {
          title: params.title,
          description: params.description,
          tags: params.tags,
          categoryId: params.categoryId || '28', // 28 = Science & Technology
          defaultLanguage: 'en',
          defaultAudioLanguage: 'en',
        },
        status: {
          privacyStatus: params.privacyStatus,
          selfDeclaredMadeForKids: params.madeForKids,
          embeddable: true,
          publicStatsViewable: true,
        },
      };

      // Add #Shorts to title if specified
      if (params.shorts && !params.title.includes('#Shorts')) {
        if (requestBody.snippet) {
          requestBody.snippet.title = `${params.title} #Shorts`;
        }
      }

      // Upload with retry
      const response = await withRetry(
        async () => {
          const res = await this.youtube.videos.insert({
            part: ['snippet', 'status'],
            requestBody,
            media: {
              body: createReadStream(params.videoPath),
            },
          });
          return res;
        },
        {
          maxAttempts: 3,
          initialDelay: 2000,
          retryCondition: (error: unknown) => {
            // Retry on rate limit or server errors
            const errorAny = error as { code?: number };
            return errorAny.code === 403 || errorAny.code === 500 || errorAny.code === 503;
          },
          onRetry: (attempt, error) => {
            logger.warn(`YouTube upload retry ${attempt}`, { error });
          },
        }
      );

      const video = response.data;

      if (!video.id) {
        throw new Error('Upload succeeded but no video ID returned');
      }

      // Verify upload
      const verified = await this.verifyUpload(video.id);
      if (!verified) {
        logger.warn('Video upload verification failed, but video may still be processing');
      }

      const result: YouTubeUploadResult = {
        videoId: video.id,
        channelId: video.snippet?.channelId || '',
        title: video.snippet?.title || params.title,
        description: video.snippet?.description || params.description,
        publishedAt: video.snippet?.publishedAt || new Date().toISOString(),
        status: {
          uploadStatus: video.status?.uploadStatus || 'unknown',
          privacyStatus: video.status?.privacyStatus || params.privacyStatus,
        },
        thumbnailUrl: video.snippet?.thumbnails?.high?.url || video.snippet?.thumbnails?.default?.url || '',
        watchUrl: `https://youtube.com/shorts/${video.id}`,
      };

      logAPICall('YouTube', 'uploadVideo', 'success', {
        videoId: result.videoId,
        watchUrl: result.watchUrl,
      });

      return ok(result);
    } catch (error) {
      let errorMessage = 'Unknown error';

      if (error instanceof Error) {
        errorMessage = error.message;

        // Handle specific error types
        if (errorMessage.includes('quota')) {
          errorMessage = 'YouTube API quota exceeded. Try again later or request quota increase.';
        } else if (errorMessage.includes('invalid_grant')) {
          errorMessage = 'Refresh token is invalid. Please regenerate using OAuth Playground.';
        } else if (errorMessage.includes('forbidden')) {
          errorMessage = 'Access forbidden. Ensure the OAuth credentials have youtube.upload scope.';
        }
      }

      logAPICall('YouTube', 'uploadVideo', 'error', { error: errorMessage });
      return err(new Error(`Failed to upload video: ${errorMessage}`));
    }
  }

  /**
   * Verify that the video was uploaded successfully
   */
  async verifyUpload(videoId: string): Promise<boolean> {
    try {
      const response = await this.youtube.videos.list({
        part: ['status', 'snippet'],
        id: [videoId],
      });

      const video = response.data.items?.[0];

      if (!video) {
        logger.warn('Video not found during verification', { videoId });
        return false;
      }

      const uploadStatus = video.status?.uploadStatus;

      if (uploadStatus === 'uploaded' || uploadStatus === 'processed') {
        logger.info('Video upload verified', { videoId, status: uploadStatus });
        return true;
      }

      if (uploadStatus === 'failed' || uploadStatus === 'rejected') {
        logger.error('Video upload failed', {
          videoId,
          status: uploadStatus,
          failureReason: video.status?.failureReason,
          rejectionReason: video.status?.rejectionReason,
        });
        return false;
      }

      // Still processing
      logger.info('Video still processing', { videoId, status: uploadStatus });
      return true;
    } catch (error) {
      logger.error('Failed to verify video upload', { videoId, error });
      return false;
    }
  }

  /**
   * Get video details
   */
  async getVideoDetails(videoId: string): Promise<Result<youtube_v3.Schema$Video>> {
    try {
      await this.ensureValidToken();

      const response = await this.youtube.videos.list({
        part: ['snippet', 'status', 'statistics', 'contentDetails'],
        id: [videoId],
      });

      const video = response.data.items?.[0];

      if (!video) {
        return err(new Error('Video not found'));
      }

      return ok(video);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return err(new Error(`Failed to get video details: ${errorMessage}`));
    }
  }

  /**
   * Update video metadata
   */
  async updateVideo(
    videoId: string,
    updates: {
      title?: string;
      description?: string;
      tags?: string[];
      privacyStatus?: 'private' | 'unlisted' | 'public';
    }
  ): Promise<Result<youtube_v3.Schema$Video>> {
    try {
      await this.ensureValidToken();

      // First get current video details
      const currentResult = await this.getVideoDetails(videoId);
      if (!currentResult.success) {
        return currentResult;
      }

      const current = currentResult.data;

      const response = await this.youtube.videos.update({
        part: ['snippet', 'status'],
        requestBody: {
          id: videoId,
          snippet: {
            title: updates.title || current.snippet?.title,
            description: updates.description || current.snippet?.description,
            tags: updates.tags || current.snippet?.tags,
            categoryId: current.snippet?.categoryId,
          },
          status: updates.privacyStatus
            ? {
                privacyStatus: updates.privacyStatus,
              }
            : undefined,
        },
      });

      return ok(response.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return err(new Error(`Failed to update video: ${errorMessage}`));
    }
  }

  /**
   * Delete a video
   */
  async deleteVideo(videoId: string): Promise<Result<void>> {
    try {
      await this.ensureValidToken();

      await this.youtube.videos.delete({ id: videoId });

      logger.info('Video deleted', { videoId });
      return ok(undefined);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return err(new Error(`Failed to delete video: ${errorMessage}`));
    }
  }

  /**
   * List channel videos
   */
  async listVideos(maxResults = 10): Promise<Result<youtube_v3.Schema$Video[]>> {
    try {
      await this.ensureValidToken();

      // First get channel info
      const channelResponse = await this.youtube.channels.list({
        part: ['contentDetails'],
        mine: true,
      });

      const uploadsPlaylistId = channelResponse.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;

      if (!uploadsPlaylistId) {
        return err(new Error('Could not find uploads playlist'));
      }

      // Get videos from uploads playlist
      const playlistResponse = await this.youtube.playlistItems.list({
        part: ['snippet'],
        playlistId: uploadsPlaylistId,
        maxResults,
      });

      const videoIds = playlistResponse.data.items?.map((item) => item.snippet?.resourceId?.videoId).filter(Boolean) as string[];

      if (!videoIds || videoIds.length === 0) {
        return ok([]);
      }

      // Get full video details
      const videosResponse = await this.youtube.videos.list({
        part: ['snippet', 'status', 'statistics'],
        id: videoIds,
      });

      return ok(videosResponse.data.items || []);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return err(new Error(`Failed to list videos: ${errorMessage}`));
    }
  }

  /**
   * Test the API connection
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.ensureValidToken();

      // Try to list channels (lightweight call)
      const response = await this.youtube.channels.list({
        part: ['snippet'],
        mine: true,
      });

      const channel = response.data.items?.[0];

      if (channel) {
        logger.info(`Connected to YouTube channel: ${channel.snippet?.title}`);
        return true;
      }

      return false;
    } catch (error) {
      logger.error('YouTube API connection test failed', { error });
      return false;
    }
  }
}

export const youtubeService = new YouTubeService();

