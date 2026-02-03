/**
 * YouTube Routes
 */

import { Router, Request, Response, NextFunction } from 'express';
import { hybridAuth, requireScope } from '../middleware/apiKeyAuth.js';
import { uploadRateLimiter } from '../middleware/rateLimit.js';
import { youtubeService } from '../../services/youtube.js';
import { assetStore } from '../queue/assetStore.js';
import { YouTubeUploadRequestSchema, ApiResponse } from '../types/index.js';
import { trackUsage, calculateCost } from '../../services/usageService.js';

const router = Router();

/**
 * POST /youtube/upload
 * Upload a rendered video to YouTube
 */
router.post(
  '/upload',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('youtube:write'),
  uploadRateLimiter,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const startTime = Date.now();

    try {
      // Validate request
      const input = YouTubeUploadRequestSchema.parse(req.body);

      // Get the asset
      const asset = assetStore.get(input.videoId);
      if (!asset) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'ASSET_NOT_FOUND',
            message: `Asset not found: ${input.videoId}`,
          },
          metadata: {
            requestId: req.requestId || 'unknown',
            processingTimeMs: Date.now() - startTime,
            timestamp: new Date().toISOString(),
          },
        };
        res.status(404).json(response);
        return;
      }

      if (asset.type !== 'rendered' && asset.type !== 'video') {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'INVALID_ASSET_TYPE',
            message: `Asset must be a video, got: ${asset.type}`,
          },
          metadata: {
            requestId: req.requestId || 'unknown',
            processingTimeMs: Date.now() - startTime,
            timestamp: new Date().toISOString(),
          },
        };
        res.status(400).json(response);
        return;
      }

      // Check if file exists
      const exists = await assetStore.exists(input.videoId);
      if (!exists) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'ASSET_FILE_NOT_FOUND',
            message: 'Asset file no longer exists',
          },
          metadata: {
            requestId: req.requestId || 'unknown',
            processingTimeMs: Date.now() - startTime,
            timestamp: new Date().toISOString(),
          },
        };
        res.status(404).json(response);
        return;
      }

      // Upload to YouTube
      const result = await youtubeService.uploadVideo({
        videoPath: asset.path,
        title: input.title,
        description: input.description || '',
        tags: input.tags || [],
        categoryId: input.categoryId,
        privacyStatus: input.privacyStatus,
        madeForKids: input.madeForKids,
        shorts: true,
      });

      if (!result.success) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'YOUTUBE_UPLOAD_FAILED',
            message: result.error.message,
          },
          metadata: {
            requestId: req.requestId || 'unknown',
            processingTimeMs: Date.now() - startTime,
            timestamp: new Date().toISOString(),
          },
        };
        res.status(500).json(response);
        return;
      }

      // Track usage
      if (req.userId) {
        trackUsage({
          userId: req.userId,
          apiKeyId: req.apiKey?.id,
          endpoint: '/youtube/upload',
          method: 'POST',
          statusCode: 200,
          responseTimeMs: Date.now() - startTime,
          cost: calculateCost('youtube:upload'),
          metadata: { youtubeVideoId: result.data.videoId },
        }).catch(() => {});
      }

      const response: ApiResponse = {
        success: true,
        data: {
          videoId: result.data.videoId,
          channelId: result.data.channelId,
          title: result.data.title,
          description: result.data.description,
          publishedAt: result.data.publishedAt,
          status: result.data.status,
          thumbnailUrl: result.data.thumbnailUrl,
          watchUrl: result.data.watchUrl,
        },
        metadata: {
          requestId: req.requestId || 'unknown',
          processingTimeMs: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /youtube/videos
 * List uploaded videos
 */
router.get(
  '/videos',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('youtube:read'),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const startTime = Date.now();

    try {
      const maxResults = parseInt(req.query.max as string) || 10;

      const result = await youtubeService.listVideos(maxResults);

      if (!result.success) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'YOUTUBE_LIST_FAILED',
            message: result.error.message,
          },
          metadata: {
            requestId: req.requestId || 'unknown',
            processingTimeMs: Date.now() - startTime,
            timestamp: new Date().toISOString(),
          },
        };
        res.status(500).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        data: {
          videos: result.data.map(v => ({
            videoId: v.id,
            title: v.snippet?.title,
            description: v.snippet?.description,
            publishedAt: v.snippet?.publishedAt,
            thumbnailUrl: v.snippet?.thumbnails?.high?.url,
            viewCount: v.statistics?.viewCount,
            likeCount: v.statistics?.likeCount,
            commentCount: v.statistics?.commentCount,
            privacyStatus: v.status?.privacyStatus,
          })),
          count: result.data.length,
        },
        metadata: {
          requestId: req.requestId || 'unknown',
          processingTimeMs: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /youtube/video/:videoId
 * Get details of a specific video
 */
router.get(
  '/video/:videoId',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('youtube:read'),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const startTime = Date.now();

    try {
      const videoId = req.params.videoId as string;

      const result = await youtubeService.getVideoDetails(videoId);

      if (!result.success) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VIDEO_NOT_FOUND',
            message: result.error.message,
          },
          metadata: {
            requestId: req.requestId || 'unknown',
            processingTimeMs: Date.now() - startTime,
            timestamp: new Date().toISOString(),
          },
        };
        res.status(404).json(response);
        return;
      }

      const v = result.data;
      const response: ApiResponse = {
        success: true,
        data: {
          videoId: v.id,
          title: v.snippet?.title,
          description: v.snippet?.description,
          publishedAt: v.snippet?.publishedAt,
          thumbnailUrl: v.snippet?.thumbnails?.high?.url,
          duration: v.contentDetails?.duration,
          viewCount: v.statistics?.viewCount,
          likeCount: v.statistics?.likeCount,
          commentCount: v.statistics?.commentCount,
          privacyStatus: v.status?.privacyStatus,
        },
        metadata: {
          requestId: req.requestId || 'unknown',
          processingTimeMs: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
);

export default router;

