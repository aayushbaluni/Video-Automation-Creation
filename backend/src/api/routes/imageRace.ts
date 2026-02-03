/**
 * Image Race Routes
 * 
 * Race 6 free image generation APIs simultaneously.
 * Returns the FIRST successful response (15-20 seconds vs 2-3 minutes).
 */

import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { hybridAuth, requireScope } from '../middleware/apiKeyAuth.js';
import { imageRacer, generateImageFast } from '../../services/imageRacer.js';
import { getProviderInfo } from '../../services/imageProviders.js';
import { assetStore } from '../queue/assetStore.js';
import { ApiResponse } from '../types/index.js';

const router = Router();

// ==================== REQUEST SCHEMAS ====================

const ImageRaceRequestSchema = z.object({
  prompt: z.string().min(1).max(2000),
  width: z.number().min(256).max(2048).default(1080),
  height: z.number().min(256).max(2048).default(1920),
  excludeProviders: z.array(z.string()).optional(),
});

// ==================== ENDPOINTS ====================

/**
 * POST /image/race
 * Race 6 image generators simultaneously - returns fastest
 */
router.post(
  '/race',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('media:generate'),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const startTime = Date.now();

    try {
      const input = ImageRaceRequestSchema.parse(req.body);

      const result = await imageRacer.race({
        prompt: input.prompt,
        width: input.width,
        height: input.height,
        excludeProviders: input.excludeProviders,
        saveToFile: true,
      });

      if (!result.success || !result.winner) {
        res.status(503).json({
          success: false,
          error: {
            code: 'ALL_PROVIDERS_FAILED',
            message: 'All 6 image providers failed. Please try again.',
            details: {
              failedProviders: result.allResults?.filter(r => !r.success).map(r => ({
                provider: r.provider,
                error: r.error,
                durationMs: r.durationMs,
              })),
            },
          },
          metadata: {
            requestId: req.requestId || 'unknown',
            processingTimeMs: Date.now() - startTime,
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Store the image as an asset
      let assetId: string | undefined;
      let downloadUrl: string | undefined;

      if (result.imagePath) {
        const asset = assetStore.store('image', result.imagePath, {
          prompt: input.prompt,
          provider: result.winner.provider,
          durationMs: result.winner.durationMs,
          width: input.width,
          height: input.height,
        });
        assetId = asset.id;
        downloadUrl = `/api/v1/assets/${asset.id}/download`;
      }

      const response: ApiResponse = {
        success: true,
        data: {
          provider: result.winner.provider,
          imageUrl: result.winner.imageUrl,
          downloadUrl,
          assetId,
          durationMs: result.winner.durationMs,
          cancelledProviders: result.cancelledCount,
          totalProviders: result.totalProviders,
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
 * GET /image/health
 * Health check for image race service
 */
router.get('/health', (_req: Request, res: Response): void => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      service: 'image-race-6-api',
      providers: 6,
      description: 'Races 6 free image APIs simultaneously, returns fastest',
      expectedTime: '15-20 seconds',
      cost: '$0 (all free)',
    },
  });
});

/**
 * GET /image/providers
 * List all racing providers and their info
 */
router.get('/providers', (_req: Request, res: Response): void => {
  const providers = getProviderInfo();

  res.json({
    success: true,
    data: {
      total: providers.length,
      providers: providers.map((p, idx) => ({
        rank: idx + 1,
        ...p,
      })),
      howItWorks: [
        '1. All 6 providers are called simultaneously',
        '2. System waits for FIRST successful response',
        '3. All other 5 providers are cancelled',
        '4. User gets image in 15-20 seconds (vs 2-3 minutes)',
      ],
    },
  });
});

/**
 * POST /image/generate
 * Alias for /race - for backward compatibility
 */
router.post(
  '/generate',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('media:generate'),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const startTime = Date.now();

    try {
      const input = ImageRaceRequestSchema.parse(req.body);

      const result = await generateImageFast(input.prompt, {
        width: input.width,
        height: input.height,
      });

      if (!result.success || !result.winner) {
        res.status(503).json({
          success: false,
          error: {
            code: 'IMAGE_GENERATION_FAILED',
            message: 'Failed to generate image',
          },
        });
        return;
      }

      // Store as asset
      let assetId: string | undefined;
      if (result.imagePath) {
        const asset = assetStore.store('image', result.imagePath, {
          prompt: input.prompt,
          provider: result.winner.provider,
        });
        assetId = asset.id;
      }

      res.json({
        success: true,
        data: {
          assetId,
          imageUrl: result.winner.imageUrl,
          imagePath: result.imagePath,
          provider: result.winner.provider,
          durationMs: result.winner.durationMs,
        },
        metadata: {
          requestId: req.requestId || 'unknown',
          processingTimeMs: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;

