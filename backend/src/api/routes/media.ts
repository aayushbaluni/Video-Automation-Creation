/**
 * Media Generation Routes (Images and Videos)
 */

import { Router, Request, Response, NextFunction } from 'express';
import { hybridAuth, requireScope } from '../middleware/apiKeyAuth.js';
import { pollinationsService } from '../../services/pollinations.js';
import { pexelsService } from '../../services/pexels.js';
import { assetStore } from '../queue/assetStore.js';
import { ImageRequestSchema, VideoSearchRequestSchema, ApiResponse } from '../types/index.js';
import { trackUsage, calculateCost } from '../../services/usageService.js';

const router = Router();

/**
 * POST /media/image
 * Generate an AI image from a prompt
 */
router.post(
  '/image',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('media:write'),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const startTime = Date.now();

    try {
      // Validate request
      const input = ImageRequestSchema.parse(req.body);

      // Generate image
      const result = await pollinationsService.generateImage(input.prompt, {
        width: input.width,
        height: input.height,
        model: input.model,
      });

      if (!result.success) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'IMAGE_GENERATION_FAILED',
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

      const image = result.data;

      // Store as asset
      const asset = assetStore.store('image', image.localPath, {
        prompt: input.prompt,
        width: image.width,
        height: image.height,
        model: input.model,
        source: 'pollinations',
      });

      // Track usage
      if (req.userId) {
        trackUsage({
          userId: req.userId,
          apiKeyId: req.apiKey?.id,
          endpoint: '/media/image',
          method: 'POST',
          statusCode: 200,
          responseTimeMs: Date.now() - startTime,
          cost: calculateCost('media:image'),
        }).catch(() => {});
      }

      const response: ApiResponse = {
        success: true,
        data: {
          assetId: asset.id,
          width: image.width,
          height: image.height,
          source: 'pollinations',
          model: input.model,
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
 * POST /media/video
 * Fetch a stock video matching a query
 */
router.post(
  '/video',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('media:write'),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const startTime = Date.now();

    try {
      // Validate request
      const input = VideoSearchRequestSchema.parse(req.body);

      // Fetch video
      const result = await pexelsService.fetchVideoForDescription(
        input.query,
        0, // sceneIndex
        input.duration
      );

      if (!result.success) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VIDEO_FETCH_FAILED',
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

      const video = result.data;

      // Store as asset
      const asset = assetStore.store('video', video.localPath, {
        query: input.query,
        duration: video.duration,
        width: video.width,
        height: video.height,
        source: 'pexels',
      });

      const response: ApiResponse = {
        success: true,
        data: {
          assetId: asset.id,
          duration: video.duration,
          width: video.width,
          height: video.height,
          source: 'pexels',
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
 * GET /media/video/search
 * Search for stock videos (returns metadata, doesn't download)
 */
router.get(
  '/video/search',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('media:read'),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const startTime = Date.now();

    try {
      const query = req.query.q as string;
      if (!query) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'MISSING_QUERY',
            message: 'Query parameter "q" is required',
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

      const perPage = parseInt(req.query.per_page as string) || 5;

      const result = await pexelsService.searchVideos(query, {
        perPage: Math.min(perPage, 20),
        orientation: 'portrait',
      });

      if (!result.success) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VIDEO_SEARCH_FAILED',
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
            id: v.id,
            duration: v.duration,
            width: v.width,
            height: v.height,
            preview: v.image,
            url: v.url,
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
 * GET /media/image/models
 * List available AI image models
 */
router.get(
  '/image/models',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('media:read'),
  (req: Request, res: Response): void => {
    const response: ApiResponse = {
      success: true,
      data: {
        models: pollinationsService.getAvailableModels(),
        default: 'flux',
      },
      metadata: {
        requestId: req.requestId || 'unknown',
        processingTimeMs: 0,
        timestamp: new Date().toISOString(),
      },
    };

    res.json(response);
  }
);

export default router;

