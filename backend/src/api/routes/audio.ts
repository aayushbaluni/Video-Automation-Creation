/**
 * Audio Generation Routes
 */

import { Router, Request, Response, NextFunction } from 'express';
import { hybridAuth, requireScope } from '../middleware/apiKeyAuth.js';
import { ttsService } from '../../services/tts.js';
import { ffmpegService } from '../../services/ffmpeg.js';
import { assetStore } from '../queue/assetStore.js';
import { AudioRequestSchema, ApiResponse } from '../types/index.js';
import { trackUsage, calculateCost } from '../../services/usageService.js';

const router = Router();

/**
 * POST /audio/generate
 * Generate TTS audio from text
 */
router.post(
  '/generate',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('audio:write'),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const startTime = Date.now();

    try {
      // Validate request
      const input = AudioRequestSchema.parse(req.body);

      // Generate audio
      const result = await ttsService.generateAudio(input.text);

      if (!result.success) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'AUDIO_GENERATION_FAILED',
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

      const audio = result.data;

      // Get actual duration
      const actualDuration = await ffmpegService.getAudioDuration(audio.localPath);

      // Store audio as asset
      const asset = assetStore.store('audio', audio.localPath, {
        duration: actualDuration,
        sampleRate: audio.sampleRate,
        format: audio.format,
        textLength: input.text.length,
        wordCount: audio.wordTimings?.length || 0,
      });

      // Track usage
      if (req.userId) {
        trackUsage({
          userId: req.userId,
          apiKeyId: req.apiKey?.id,
          endpoint: '/audio/generate',
          method: 'POST',
          statusCode: 200,
          responseTimeMs: Date.now() - startTime,
          cost: calculateCost('audio:generate'),
        }).catch(() => {});
      }

      const response: ApiResponse = {
        success: true,
        data: {
          assetId: asset.id,
          duration: actualDuration,
          sampleRate: audio.sampleRate,
          format: audio.format,
          wordTimings: audio.wordTimings,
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
 * GET /audio/voices
 * List available TTS voices
 */
router.get(
  '/voices',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('audio:read'),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const startTime = Date.now();

    try {
      const voices = await ttsService.listVoices();
      const recommended = ttsService.getRecommendedVoices();

      const response: ApiResponse = {
        success: true,
        data: {
          voices,
          recommended,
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

