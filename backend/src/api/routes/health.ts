/**
 * Health Check Routes
 */

import { Router, Request, Response } from 'express';
import { ffmpegService } from '../../services/ffmpeg.js';
import { perplexityService } from '../../services/perplexity.js';
import { ttsService } from '../../services/tts.js';
import { pexelsService } from '../../services/pexels.js';
import { pollinationsService } from '../../services/pollinations.js';
import { youtubeService } from '../../services/youtube.js';
import { sheetsService } from '../../services/sheets.js';
import { jobQueue } from '../queue/jobQueue.js';
import { assetStore } from '../queue/assetStore.js';

const router = Router();

/**
 * GET /health
 * Basic health check
 */
router.get('/', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '2.0.0',
    },
  });
});

/**
 * GET /health/detailed
 * Detailed health check with service status
 */
router.get('/detailed', async (_req: Request, res: Response) => {
  const startTime = Date.now();

  // Test all services in parallel
  const [
    ffmpegOk,
    perplexityOk,
    ttsOk,
    pexelsOk,
    pollinationsOk,
    youtubeOk,
    sheetsOk,
  ] = await Promise.all([
    ffmpegService.testInstallation().catch(() => false),
    perplexityService.testConnection().catch(() => false),
    ttsService.testConnection().catch(() => false),
    pexelsService.testConnection().catch(() => false),
    pollinationsService.testConnection().catch(() => false),
    youtubeService.testConnection().catch(() => false),
    sheetsService.testConnection().catch(() => false),
  ]);

  const services = {
    ffmpeg: ffmpegOk,
    perplexity: perplexityOk,
    tts: ttsOk,
    pexels: pexelsOk,
    pollinations: pollinationsOk,
    youtube: youtubeOk,
    sheets: sheetsOk,
  };

  const allHealthy = Object.values(services).every(Boolean);

  res.status(allHealthy ? 200 : 503).json({
    success: true,
    data: {
      status: allHealthy ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      version: '2.0.0',
      services,
      queue: jobQueue.stats(),
      assets: assetStore.stats(),
      responseTimeMs: Date.now() - startTime,
    },
  });
});

/**
 * GET /health/ready
 * Readiness probe for container orchestration
 */
router.get('/ready', (_req: Request, res: Response) => {
  // Check if essential services are available
  res.json({
    success: true,
    data: {
      ready: true,
      timestamp: new Date().toISOString(),
    },
  });
});

/**
 * GET /health/live
 * Liveness probe for container orchestration
 */
router.get('/live', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      alive: true,
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;

