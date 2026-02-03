/**
 * Script Generation Routes
 */

import { Router, Request, Response, NextFunction } from 'express';
import { hybridAuth, requireScope } from '../middleware/apiKeyAuth.js';
import { perplexityService } from '../../services/perplexity.js';
import { assetStore } from '../queue/assetStore.js';
import { ScriptRequestSchema, ApiResponse } from '../types/index.js';
import { writeFile } from 'fs/promises';
import { getTempPath, generateFilename } from '../../utils/helpers.js';
import { trackUsage, calculateCost } from '../../services/usageService.js';

const router = Router();

/**
 * POST /script/generate
 * Generate a video script from a topic
 */
router.post(
  '/generate',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('script:write'),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const startTime = Date.now();

    try {
      // Validate request
      const input = ScriptRequestSchema.parse(req.body);

      // Generate script
      const result = await perplexityService.generateScript(input.topic);

      if (!result.success) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'SCRIPT_GENERATION_FAILED',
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

      const script = result.data;

      // Store script as asset for later use
      const scriptPath = getTempPath(generateFilename('script', 'json'));
      await writeFile(scriptPath, JSON.stringify(script, null, 2));
      
      const asset = assetStore.store('script', scriptPath, {
        topic: input.topic,
        title: script.title,
        scenes: script.scenes.length,
        duration: script.totalDuration,
      });

      // Track usage
      if (req.userId) {
        trackUsage({
          userId: req.userId,
          apiKeyId: req.apiKey?.id,
          endpoint: '/script/generate',
          method: 'POST',
          statusCode: 200,
          responseTimeMs: Date.now() - startTime,
          cost: calculateCost('script:generate'),
        }).catch(() => {});
      }

      const response: ApiResponse = {
        success: true,
        data: {
          assetId: asset.id,
          script: {
            title: script.title,
            topic: script.topic,
            scenes: script.scenes,
            totalDuration: script.totalDuration,
          },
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

