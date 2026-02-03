import axios, { AxiosError } from 'axios';
import { writeFile } from 'fs/promises';
import { config } from '../config/index.js';
import { logger, logAPICall } from '../utils/logger.js';
import { getTempPath, generateFilename, withRetry, ensureParentDir } from '../utils/helpers.js';
import type { PexelsVideo, PexelsVideoFile, MediaAsset, Result } from '../types/index.js';
import { ok, err } from '../types/index.js';

// Pexels API response (snake_case)
interface PexelsAPIVideo {
  id: number;
  width: number;
  height: number;
  duration: number;
  url: string;
  image: string;
  video_files: Array<{
    id: number;
    quality: string;
    file_type: string;
    width: number;
    height: number;
    fps: number;
    link: string;
  }>;
}

interface PexelsSearchResponse {
  page: number;
  per_page: number;
  total_results: number;
  videos: PexelsAPIVideo[];
}

// Map Pexels API response to our types
function mapPexelsVideo(apiVideo: PexelsAPIVideo): PexelsVideo {
  return {
    id: apiVideo.id,
    width: apiVideo.width,
    height: apiVideo.height,
    duration: apiVideo.duration,
    url: apiVideo.url,
    image: apiVideo.image,
    videoFiles: (apiVideo.video_files || []).map(vf => ({
      id: vf.id,
      quality: vf.quality,
      fileType: vf.file_type,
      width: vf.width,
      height: vf.height,
      fps: vf.fps,
      link: vf.link,
    })),
  };
}

/**
 * Pexels API Service for free stock videos
 */
export class PexelsService {
  private readonly apiKey: string;
  private readonly endpoint: string;

  constructor() {
    this.apiKey = config.env.PEXELS_API_KEY;
    this.endpoint = config.apis.pexels;
  }

  /**
   * Search for videos matching a query
   */
  async searchVideos(query: string, options: { perPage?: number; orientation?: string; minDuration?: number; maxDuration?: number } = {}): Promise<Result<PexelsVideo[]>> {
    const { perPage = 5, orientation = 'portrait', minDuration = 5, maxDuration = 30 } = options;

    logAPICall('Pexels', 'searchVideos', 'start', { query });

    try {
      const response = await withRetry(
        async () => {
          const res = await axios.get<PexelsSearchResponse>(this.endpoint, {
            headers: {
              Authorization: this.apiKey,
            },
            params: {
              query: this.optimizeQuery(query),
              per_page: perPage,
              orientation,
              size: 'medium',
            },
            timeout: 15000,
          });
          return res;
        },
        {
          maxAttempts: 3,
          retryCondition: (error) => {
            if (error instanceof AxiosError) {
              const status = error.response?.status;
              return status === 429 || status === 500 || status === 503;
            }
            return false;
          },
          onRetry: (attempt, error) => {
            logger.warn(`Pexels API retry ${attempt}`, { error });
          },
        }
      );

      // Map API response to our types and filter by duration
      const mappedVideos = response.data.videos.map(mapPexelsVideo);
      const filteredVideos = mappedVideos.filter((video) => video.duration >= minDuration && video.duration <= maxDuration);

      logAPICall('Pexels', 'searchVideos', 'success', {
        query,
        totalResults: response.data.total_results,
        filteredCount: filteredVideos.length,
      });

      return ok(filteredVideos);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logAPICall('Pexels', 'searchVideos', 'error', { error: errorMessage });
      return err(new Error(`Failed to search videos: ${errorMessage}`));
    }
  }

  /**
   * Download a video and return as MediaAsset
   */
  async downloadVideo(video: PexelsVideo, sceneIndex: number, targetDuration: number): Promise<Result<MediaAsset>> {
    logAPICall('Pexels', 'downloadVideo', 'start', { videoId: video.id });

    try {
      // Select the best video file (prefer HD, portrait orientation)
      const videoFile = this.selectBestVideoFile(video.videoFiles);

      if (!videoFile) {
        throw new Error('No suitable video file found');
      }

      const outputPath = getTempPath(generateFilename(`pexels_${video.id}`, 'mp4'));
      await ensureParentDir(outputPath);

      // Download video
      const response = await axios.get(videoFile.link, {
        responseType: 'arraybuffer',
        timeout: 60000,
        headers: {
          Authorization: this.apiKey,
        },
      });

      await writeFile(outputPath, Buffer.from(response.data));

      const mediaAsset: MediaAsset = {
        type: 'video',
        source: 'pexels',
        localPath: outputPath,
        duration: Math.min(video.duration, targetDuration),
        width: videoFile.width,
        height: videoFile.height,
        sceneIndex,
      };

      logAPICall('Pexels', 'downloadVideo', 'success', {
        videoId: video.id,
        path: outputPath,
      });

      return ok(mediaAsset);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logAPICall('Pexels', 'downloadVideo', 'error', { error: errorMessage });
      return err(new Error(`Failed to download video: ${errorMessage}`));
    }
  }

  /**
   * Fetch and download a video for a visual description
   * Now accepts multiple fallback queries to try in order
   */
  async fetchVideoForDescription(
    description: string, 
    sceneIndex: number, 
    targetDuration: number,
    fallbackQueries?: string[]
  ): Promise<Result<MediaAsset>> {
    // Build list of queries to try (most specific first)
    const queriesToTry: string[] = [description];
    
    if (fallbackQueries && fallbackQueries.length > 0) {
      queriesToTry.push(...fallbackQueries);
    }
    
    // Try each query in order
    for (const query of queriesToTry) {
      logger.debug(`Pexels: Trying query "${query}"...`);
      
      const searchResult = await this.searchVideos(query, {
        perPage: 10, // Get more results for better matching
        orientation: 'portrait',
        minDuration: Math.max(targetDuration - 2, 3),
        maxDuration: targetDuration + 15,
      });

      if (searchResult.success && searchResult.data.length > 0) {
        const selectedVideo = this.selectBestVideo(searchResult.data, targetDuration);
        logger.info(`Pexels: Found video for "${query}" (ID: ${selectedVideo.id})`);
        return this.downloadVideo(selectedVideo, sceneIndex, targetDuration);
      }
    }
    
    // All queries failed - return error (prefer AI image over irrelevant stock)
    logger.warn(`Pexels: No relevant videos found for any query`, { queries: queriesToTry });
    return err(new Error(`No relevant videos found for: ${description}`));
  }
  
  /**
   * Search with multiple fallback queries
   * Returns the first successful result
   */
  async searchWithFallbacks(queries: string[], options: { perPage?: number; orientation?: string } = {}): Promise<Result<PexelsVideo[]>> {
    for (const query of queries) {
      const result = await this.searchVideos(query, options);
      if (result.success && result.data.length > 0) {
        return result;
      }
    }
    return err(new Error('No videos found for any query'));
  }

  /**
   * Optimize query for better search results
   */
  private optimizeQuery(query: string): string {
    // Remove overly specific terms that might not return results
    const stopWords = ['the', 'a', 'an', 'with', 'and', 'or', 'in', 'on', 'at', 'to', 'for', 'of', 'by'];

    const words = query
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter((word) => word.length > 2 && !stopWords.includes(word));

    // Take first 3-4 most relevant words
    return words.slice(0, 4).join(' ');
  }

  /**
   * Generate topic-based fallback queries (no generic terms)
   * Only returns queries that are directly related to the topic
   */
  generateFallbackQueries(query: string, topic?: string): string[] {
    const fallbacks: string[] = [];
    
    // Words to NEVER use as search queries (cause irrelevant results)
    const skipWords = new Set([
      // Generic/useless words
      'with', 'from', 'this', 'that', 'have', 'been', 'will', 'what', 'when', 
      'where', 'which', 'about', 'into', 'through', 'during', 'before', 'after',
      'above', 'below', 'between', 'under', 'again', 'further', 'then', 'once',
      'here', 'there', 'why', 'how', 'both', 'each', 'few', 'more', 'most', 
      'other', 'some', 'such', 'only', 'same', 'just', 'very', 'really',
      // Visual/style terms (not searchable subjects)
      'glowing', 'dramatic', 'cinematic', 'photorealistic', 'futuristic', 'modern',
      'beautiful', 'stunning', 'amazing', 'incredible', 'epic', 'vibrant', 'bright',
      'dark', 'light', 'shot', 'view', 'angle', 'aerial', 'close', 'wide', 'zoom',
      'perspective', 'background', 'foreground', 'scene', 'image', 'photo', 'video',
      'showing', 'featuring', 'displaying', 'depicting', 'illustrating'
    ]);
    
    // Only use topic-derived queries (the actual subject matter)
    if (topic) {
      const topicWords = topic.toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 3 && !skipWords.has(w));
      
      // Add meaningful topic words
      for (const word of topicWords.slice(0, 3)) {
        if (!fallbacks.includes(word)) {
          fallbacks.push(word);
        }
      }
      
      // Add pairs of topic words
      if (topicWords.length >= 2) {
        const pair = topicWords.slice(0, 2).join(' ');
        if (!fallbacks.includes(pair)) {
          fallbacks.unshift(pair); // Add to front
        }
      }
    }
    
    // Note: We intentionally DON'T extract words from the visual description
    // because they're often useless terms like "aerial", "shot", "dramatic"
    
    return fallbacks;
  }

  /**
   * Select the best video file from available options
   */
  private selectBestVideoFile(files: PexelsVideoFile[]): PexelsVideoFile | undefined {
    // Prefer portrait orientation (height > width) and HD quality
    const sortedFiles = files
      .filter((f) => f.height >= f.width) // Portrait or square
      .sort((a, b) => {
        // Prefer HD quality (720p-1080p)
        const aScore = a.height >= 720 && a.height <= 1920 ? 1000 - Math.abs(1080 - a.height) : 0;
        const bScore = b.height >= 720 && b.height <= 1920 ? 1000 - Math.abs(1080 - b.height) : 0;
        return bScore - aScore;
      });

    // If no portrait videos, use the highest quality landscape video
    if (sortedFiles.length === 0) {
      return files.sort((a, b) => b.height - a.height)[0];
    }

    return sortedFiles[0];
  }

  /**
   * Select the best matching video based on duration
   */
  private selectBestVideo(videos: PexelsVideo[], targetDuration: number): PexelsVideo {
    // Sort by how close the duration is to target
    const sorted = [...videos].sort((a, b) => {
      const aDiff = Math.abs(a.duration - targetDuration);
      const bDiff = Math.abs(b.duration - targetDuration);
      return aDiff - bDiff;
    });

    return sorted[0] ?? videos[0]!;
  }

  /**
   * Test the API connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const result = await this.searchVideos('technology', { perPage: 1 });
      return result.success && result.data.length > 0;
    } catch (error) {
      logger.error('Pexels API connection test failed', { error });
      return false;
    }
  }
}

export const pexelsService = new PexelsService();

