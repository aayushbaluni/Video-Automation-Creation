/**
 * Usage Analytics Routes
 */

import { Router, Request, Response } from 'express';
import { sessionAuth } from '../middleware/sessionAuth.js';
import { apiKeyAuth, requireScope } from '../middleware/apiKeyAuth.js';
import * as usageService from '../../services/usageService.js';
import { getUserVideos, getUserVideoStats, Video } from '../../repositories/videoRepository.js';
import { logger } from '../../utils/logger.js';

const router = Router();

/**
 * Helper function to get usage stats for a user
 */
async function getUserUsageStats(req: Request, res: Response): Promise<void> {
  try {
    // Check for API key first
    const apiKeyHeader = req.headers['x-api-key'] as string;
    
    let userId: string;
    
    if (apiKeyHeader) {
      // Use API key auth
      const keyMiddleware = apiKeyAuth({ required: true });
      await new Promise<void>((resolve, reject) => {
        keyMiddleware(req, res, (err?: any) => {
          if (err) reject(err);
          else resolve();
        });
      });
      
      if (!req.apiKey) {
        res.status(401).json({
          success: false,
          error: 'Invalid API key',
        });
        return;
      }
      
      // Check scope
      const { hasScope } = await import('../../services/keyService.js');
      if (!hasScope(req.apiKey.scopes, 'usage:read')) {
        res.status(403).json({
          success: false,
          error: 'Missing required scope: usage:read',
        });
        return;
      }
      
      userId = req.apiKey.userId;
    } else {
      // Use session auth
      const sessionMiddleware = sessionAuth({ required: true });
      await new Promise<void>((resolve, reject) => {
        sessionMiddleware(req, res, (err?: any) => {
          if (err) reject(err);
          else resolve();
        });
      });
      
      if (!req.userId) {
        res.status(401).json({
          success: false,
          error: 'Authentication required',
        });
        return;
      }
      
      userId = req.userId;
    }
    
    const period = (req.query.period as 'day' | 'week' | 'month' | 'all') || 'month';
    const includeJobs = req.query.includeJobs !== 'false'; // Include by default
    const jobLimit = Math.min(parseInt(req.query.jobLimit as string) || 10, 50);
    
    const [usageStats, videoStats, recentVideos] = await Promise.all([
      usageService.getStats(userId, period),
      getUserVideoStats(userId),
      includeJobs ? getUserVideos({ userId, limit: jobLimit }) : Promise.resolve({ videos: [], total: 0 }),
    ]);
    
    // Transform videos to job format for frontend
    const recentJobs = recentVideos.videos.map((video: Video) => ({
      id: video.id,
      jobId: video.job_id,
      topic: video.topic,
      title: video.title,
      status: video.status,
      videoPath: video.video_path,
      videoUrl: video.video_url, // S3 public URL
      s3Key: video.s3_key,
      youtubeId: video.youtube_id,
      youtubeUrl: video.youtube_url,
      duration: video.duration,
      cost: video.cost,
      createdAt: video.created_at,
      completedAt: video.completed_at,
    }));
    
    res.json({
      success: true,
      data: {
        period,
        usage: usageStats,
        videos: videoStats,
        recentJobs: {
          jobs: recentJobs,
          total: recentVideos.total,
        },
      },
    });
  } catch (error: any) {
    logger.error('Failed to get usage stats', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to get usage statistics',
    });
  }
}

/**
 * GET /usage/me - Get current user's usage statistics
 * Supports both session auth and API key auth
 */
router.get('/me', getUserUsageStats);

/**
 * GET /usage/stats - Get usage statistics (alias for /me)
 * Supports both session auth and API key auth
 */
router.get('/stats', getUserUsageStats);

/**
 * GET /usage/logs - Get usage logs
 */
router.get('/logs', sessionAuth(), async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = Math.min(parseInt(req.query.pageSize as string) || 50, 100);
    const endpoint = req.query.endpoint as string;
    const apiKeyId = req.query.apiKeyId as string;
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
    
    const result = await usageService.getUsageLogs({
      userId: req.userId!,
      startDate,
      endDate,
      endpoint,
      apiKeyId,
      page,
      pageSize,
    });
    
    res.json({
      success: true,
      data: {
        logs: result.logs,
        pagination: {
          page: result.page,
          pageSize: result.pageSize,
          total: result.total,
          totalPages: result.totalPages,
        },
      },
    });
  } catch (error: any) {
    logger.error('Failed to get usage logs', { error, userId: req.userId });
    res.status(500).json({
      success: false,
      error: 'Failed to get usage logs',
    });
  }
});

/**
 * GET /usage/videos - Get user's video history
 */
router.get('/videos', sessionAuth(), async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = Math.min(parseInt(req.query.pageSize as string) || 50, 100);
    const status = req.query.status as string;
    
    const { videos, total } = await getUserVideos({
      userId: req.userId!,
      status,
      offset: (page - 1) * pageSize,
      limit: pageSize,
    });
    
    res.json({
      success: true,
      data: {
        videos,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      },
    });
  } catch (error: any) {
    logger.error('Failed to get videos', { error, userId: req.userId });
    res.status(500).json({
      success: false,
      error: 'Failed to get video history',
    });
  }
});

/**
 * GET /usage/rate-limit - Check rate limit status
 */
router.get('/rate-limit', sessionAuth(), async (req: Request, res: Response) => {
  try {
    const apiKeyId = req.query.apiKeyId as string;
    const dailyLimit = 1000; // Default limit
    
    const rateLimit = await usageService.checkRateLimit(req.userId!, dailyLimit, apiKeyId);
    
    res.json({
      success: true,
      data: rateLimit,
    });
  } catch (error: any) {
    logger.error('Failed to check rate limit', { error, userId: req.userId });
    res.status(500).json({
      success: false,
      error: 'Failed to check rate limit',
    });
  }
});

/**
 * GET /usage/costs - Get cost breakdown
 */
router.get('/costs', sessionAuth(), async (req: Request, res: Response) => {
  try {
    const period = (req.query.period as 'day' | 'week' | 'month' | 'all') || 'month';
    const stats = await usageService.getStats(req.userId!, period);
    
    res.json({
      success: true,
      data: {
        period,
        total_cost: stats.total_cost,
        cost_by_operation: usageService.OPERATION_COSTS,
        requests_by_endpoint: stats.requests_by_endpoint,
      },
    });
  } catch (error: any) {
    logger.error('Failed to get costs', { error, userId: req.userId });
    res.status(500).json({
      success: false,
      error: 'Failed to get cost breakdown',
    });
  }
});

export { router as usageRouter };

