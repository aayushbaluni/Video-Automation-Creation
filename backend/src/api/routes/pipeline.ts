/**
 * Pipeline Routes - Full Video Generation
 */

import { Router, Request, Response, NextFunction } from 'express';
import { hybridAuth, requireScope } from '../middleware/apiKeyAuth.js';
import { requireRole } from '../middleware/sessionAuth.js';
import { strictRateLimiter } from '../middleware/rateLimit.js';
import { pipelineOrchestrator } from '../../pipeline/orchestrator.js';
import { jobQueue } from '../queue/jobQueue.js';
import { assetStore } from '../queue/assetStore.js';
import { PipelineRequestSchema, ApiResponse, JobStatusResponse } from '../types/index.js';
import { createVideo, updateVideo } from '../../repositories/videoRepository.js';
import { trackUsage, calculateCost } from '../../services/usageService.js';

const router = Router();

/**
 * POST /pipeline/generate
 * Start a full video generation pipeline (async)
 */
router.post(
  '/generate',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('pipeline:execute'),
  strictRateLimiter,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const startTime = Date.now();
    const userId = req.userId;
    const apiKeyId = req.apiKey?.id;

    try {
      // Validate request
      const input = PipelineRequestSchema.parse(req.body);

      // Create job
      const job = jobQueue.create('pipeline', input, {
        userId,
        webhookUrl: input.webhookUrl,
        webhookSecret: input.webhookSecret,
      });

      // Create video record in database
      let videoRecord: any = null;
      if (userId) {
        videoRecord = await createVideo({
          user_id: userId,
          api_key_id: apiKeyId,
          job_id: job.id,
          topic: input.topic,
          title: input.title,
          metadata: { input },
        });
      }

      // Start job in background
      setImmediate(async () => {
        try {
          jobQueue.start(job.id);

          // Update video status
          if (videoRecord) {
            await updateVideo(videoRecord.id, { status: 'running' });
          }

          // Set up progress reporting
          pipelineOrchestrator.setProgressCallback((step, percent, message) => {
            jobQueue.updateProgress(job.id, step as any, percent, message);
          });

          const result = await pipelineOrchestrator.run({
            topic: input.topic,
            title: input.title,
            description: input.description,
            tags: input.tags,
            // Voice options
            voice: input.voice,
            speakingRate: input.speakingRate,
            pitch: input.pitch,
            // Captions
            enableCaptions: input.enableCaptions,
            captionStyle: input.captionStyle,
            captionPosition: input.captionPosition,
            // Media
            preferAiImages: input.preferAiImages,
            imageRacing: input.imageRacing,
            imageCache: input.imageCache,
            // YouTube
            uploadToYouTube: input.uploadToYouTube,
            privacyStatus: input.privacyStatus,
            // Logging
            logToSheets: input.logToSheets,
            // User context for S3 organization
            userId,
          });

          if (result.success) {
            // Store rendered video as asset
            const asset = assetStore.store('rendered', result.videoPath, {
              title: result.title,
              duration: result.duration,
              videoId: result.videoId,
              cost: result.cost,
              metrics: result.metrics,
            });

            await jobQueue.complete(job.id, {
              assetId: asset.id,
              videoId: result.videoId,
              videoPath: result.videoPath,
              videoUrl: result.videoUrl, // S3 public URL
              s3Key: result.s3Key,
              title: result.title,
              description: result.description,
              duration: result.duration,
              cost: result.cost,
              metrics: result.metrics,
              watchUrl: result.videoId ? `https://youtube.com/shorts/${result.videoId}` : undefined,
            });

            // Update video record
            if (videoRecord) {
              await updateVideo(videoRecord.id, {
                status: 'completed',
                title: result.title,
                video_path: result.videoPath,
                video_url: result.videoUrl, // S3 URL
                s3_key: result.s3Key,
                youtube_id: result.videoId,
                youtube_url: result.videoId ? `https://youtube.com/shorts/${result.videoId}` : undefined,
                duration: result.duration,
                cost: result.cost.total,
                completed_at: new Date(),
              });
            }

            // Track usage
            if (userId) {
              await trackUsage({
                userId,
                apiKeyId,
                endpoint: '/pipeline/generate',
                method: 'POST',
                statusCode: 200,
                responseTimeMs: Date.now() - startTime,
                cost: calculateCost('video:generate'),
                metadata: { jobId: job.id, videoId: result.videoId },
              });
            }
          } else {
            await jobQueue.fail(job.id, {
              code: 'PIPELINE_FAILED',
              message: result.errors[0]?.message || 'Pipeline failed',
              details: { errors: result.errors },
            });

            // Update video record
            if (videoRecord) {
              await updateVideo(videoRecord.id, {
                status: 'failed',
                metadata: { errors: result.errors },
              });
            }
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          await jobQueue.fail(job.id, {
            code: 'PIPELINE_ERROR',
            message: errorMessage,
          });

          // Update video record
          if (videoRecord) {
            await updateVideo(videoRecord.id, {
              status: 'failed',
              metadata: { error: errorMessage },
            });
          }
        }
      });

      // Return job info immediately
      const response: ApiResponse<JobStatusResponse> = {
        success: true,
        data: {
          jobId: job.id,
          status: 'pending',
          progress: {
            percent: 0,
            step: 0,
            totalSteps: 5,
            currentStep: 'Queued',
            message: 'Job queued, starting soon...',
          },
          createdAt: job.createdAt.toISOString(),
          estimatedTimeRemaining: 120, // ~2 minutes typical
          statusUrl: `/api/v1/pipeline/status/${job.id}`,
          polling: {
            recommended: 3000,  // Poll every 3 seconds
            min: 1000,          // Don't poll faster than 1 second
            max: 10000,         // Max 10 seconds between polls
          },
        },
        metadata: {
          requestId: req.requestId || 'unknown',
          processingTimeMs: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        },
      };

      res.status(202).json(response);
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /pipeline/status/:jobId
 * Get the status of a pipeline job
 */
router.get(
  '/status/:jobId',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('video:read'),
  (req: Request, res: Response): void => {
    const startTime = Date.now();
    const jobId = req.params.jobId as string;

    const job = jobQueue.get(jobId);

    if (!job) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'JOB_NOT_FOUND',
          message: `Job not found: ${jobId}`,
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

    // Ownership check
    if (job.userId && job.userId !== req.userId) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'You do not have permission to access this job',
        },
        metadata: {
          requestId: req.requestId || 'unknown',
          processingTimeMs: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        },
      };
      res.status(403).json(response);
      return;
    }

    // Calculate estimated time remaining based on progress
    let estimatedTimeRemaining: number | undefined;
    if (job.status === 'running' && job.progress && job.startedAt) {
      const elapsed = Date.now() - job.startedAt.getTime();
      const percentDone = job.progress.percent || 1;
      if (percentDone > 0 && percentDone < 100) {
        const totalEstimated = (elapsed / percentDone) * 100;
        estimatedTimeRemaining = Math.round((totalEstimated - elapsed) / 1000);
      }
    }

    // Determine polling interval based on status
    let pollingInterval = 3000;
    if (job.status === 'pending') pollingInterval = 2000;
    if (job.status === 'completed' || job.status === 'failed') pollingInterval = 0;

    const response: ApiResponse<JobStatusResponse> = {
      success: true,
      data: {
        jobId: job.id,
        status: job.status,
        progress: job.progress || {
          percent: 0,
          step: 0,
          totalSteps: 5,
          currentStep: 'Queued',
          message: 'Waiting to start...',
        },
        result: job.result,
        error: job.error,
        createdAt: job.createdAt.toISOString(),
        startedAt: job.startedAt?.toISOString(),
        completedAt: job.completedAt?.toISOString(),
        estimatedTimeRemaining,
        statusUrl: `/api/v1/pipeline/status/${job.id}`,
        polling: {
          recommended: pollingInterval,
          min: 1000,
          max: 10000,
        },
      },
      metadata: {
        requestId: req.requestId || 'unknown',
        processingTimeMs: Date.now() - startTime,
        timestamp: new Date().toISOString(),
      },
    };

    res.json(response);
  }
);

/**
 * GET /pipeline/result/:jobId
 * Get the result of a completed job with video data
 */
router.get(
  '/result/:jobId',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('video:read'),
  async (req: Request, res: Response): Promise<void> => {
    const startTime = Date.now();
    const jobId = req.params.jobId as string;

    const job = jobQueue.get(jobId);

    if (!job) {
      res.status(404).json({
        success: false,
        error: {
          code: 'JOB_NOT_FOUND',
          message: `Job not found: ${jobId}`,
        },
      });
      return;
    }

    // Ownership check
    if (job.userId && job.userId !== req.userId) {
      res.status(403).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'You do not have permission to access this job',
        },
      });
      return;
    }

    if (job.status !== 'completed') {
      res.status(400).json({
        success: false,
        error: {
          code: 'JOB_NOT_COMPLETED',
          message: `Job is not completed yet. Current status: ${job.status}`,
          details: {
            status: job.status,
            progress: job.progress,
          },
        },
      });
      return;
    }

    const result = job.result as any;
    
    // Get asset info if available
    let videoUrl: string | undefined;
    let thumbnailUrl: string | undefined;
    let expiresAt: string | undefined;
    
    if (result?.assetId) {
      const asset = assetStore.get(result.assetId);
      if (asset) {
        videoUrl = `/api/v1/assets/${asset.id}/download`;
        expiresAt = asset.expiresAt.toISOString();
      }
    }

    const response: ApiResponse = {
      success: true,
      data: {
        jobId: job.id,
        status: 'completed',
        video: {
          title: result?.title,
          description: result?.description,
          duration: result?.duration,
          localPath: result?.videoPath,
          downloadUrl: videoUrl,
          expiresAt,
          // S3 public URL (permanent, if S3 enabled)
          publicUrl: result?.videoUrl,
          s3Key: result?.s3Key,
        },
        youtube: result?.videoId ? {
          videoId: result.videoId,
          watchUrl: result.watchUrl || `https://youtube.com/shorts/${result.videoId}`,
          embedUrl: `https://www.youtube.com/embed/${result.videoId}`,
        } : null,
        // S3 section for clarity
        storage: result?.videoUrl ? {
          provider: 's3',
          url: result.videoUrl,
          key: result.s3Key,
        } : null,
        cost: result?.cost,
        metrics: result?.metrics,
        createdAt: job.createdAt.toISOString(),
        completedAt: job.completedAt?.toISOString(),
      },
      metadata: {
        requestId: req.requestId || 'unknown',
        processingTimeMs: Date.now() - startTime,
        timestamp: new Date().toISOString(),
      },
    };

    res.json(response);
  }
);

/**
 * GET /pipeline/download/:jobId
 * Download the video file from a completed job
 */
router.get(
  '/download/:jobId',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('video:read'),
  async (req: Request, res: Response): Promise<void> => {
    const jobId = req.params.jobId as string;
    const job = jobQueue.get(jobId);

    if (!job) {
      res.status(404).json({
        success: false,
        error: { code: 'JOB_NOT_FOUND', message: 'Job not found' },
      });
      return;
    }

    // Ownership check
    if (job.userId && job.userId !== req.userId) {
      res.status(403).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'You do not have permission to access this job' },
      });
      return;
    }

    if (job.status !== 'completed') {
      res.status(400).json({
        success: false,
        error: { 
          code: 'JOB_NOT_COMPLETED', 
          message: `Job not completed. Status: ${job.status}` 
        },
      });
      return;
    }

    const result = job.result as any;
    
    // Try to get from asset store first
    if (result?.assetId) {
      const asset = assetStore.get(result.assetId);
      if (asset) {
        const fs = await import('fs');
        const path = await import('path');
        
        if (!fs.existsSync(asset.path)) {
          res.status(404).json({
            success: false,
            error: { code: 'FILE_NOT_FOUND', message: 'Video file not found' },
          });
          return;
        }

        const stat = fs.statSync(asset.path);
        const filename = path.basename(asset.path);
        
        res.setHeader('Content-Type', 'video/mp4');
        res.setHeader('Content-Length', stat.size);
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('X-Video-Duration', result?.duration || 0);
        res.setHeader('X-Video-Title', encodeURIComponent(result?.title || 'video'));
        
        const stream = fs.createReadStream(asset.path);
        stream.pipe(res);
        return;
      }
    }

    // Fallback to video path
    if (result?.videoPath) {
      const fs = await import('fs');
      const path = await import('path');
      
      if (!fs.existsSync(result.videoPath)) {
        res.status(404).json({
          success: false,
          error: { code: 'FILE_NOT_FOUND', message: 'Video file not found' },
        });
        return;
      }

      const stat = fs.statSync(result.videoPath);
      const filename = path.basename(result.videoPath);
      
      res.setHeader('Content-Type', 'video/mp4');
      res.setHeader('Content-Length', stat.size);
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      
      const stream = fs.createReadStream(result.videoPath);
      stream.pipe(res);
      return;
    }

    res.status(404).json({
      success: false,
      error: { code: 'NO_VIDEO', message: 'No video file associated with this job' },
    });
  }
);

/**
 * GET /pipeline/stream/:jobId
 * Stream the video (for preview in browser)
 */
router.get(
  '/stream/:jobId',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('video:read'),
  async (req: Request, res: Response): Promise<void> => {
    const jobId = req.params.jobId as string;
    const job = jobQueue.get(jobId);

    if (!job || job.status !== 'completed') {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Video not found' },
      });
      return;
    }

    // Ownership check
    if (job.userId && job.userId !== req.userId) {
      res.status(403).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'You do not have permission to access this job' },
      });
      return;
    }

    const result = job.result as any;
    let videoPath: string | undefined;

    // Get video path
    if (result?.assetId) {
      const asset = assetStore.get(result.assetId);
      if (asset) videoPath = asset.path;
    }
    if (!videoPath && result?.videoPath) {
      videoPath = result.videoPath;
    }

    if (!videoPath) {
      res.status(404).json({
        success: false,
        error: { code: 'NO_VIDEO', message: 'No video file found' },
      });
      return;
    }

    const fs = await import('fs');
    
    if (!fs.existsSync(videoPath)) {
      res.status(404).json({
        success: false,
        error: { code: 'FILE_NOT_FOUND', message: 'Video file not found' },
      });
      return;
    }

    const stat = fs.statSync(videoPath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      // Handle range requests for seeking
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0]!, 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunkSize = end - start + 1;

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': 'video/mp4',
      });

      const stream = fs.createReadStream(videoPath, { start, end });
      stream.pipe(res);
    } else {
      // Full file request
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': 'video/mp4',
        'Accept-Ranges': 'bytes',
      });

      const stream = fs.createReadStream(videoPath);
      stream.pipe(res);
    }
  }
);

/**
 * GET /pipeline/jobs
 * List all pipeline jobs
 */
router.get(
  '/jobs',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('video:read'),
  (req: Request, res: Response): void => {
    const startTime = Date.now();
    const status = req.query.status as string | undefined;

    const jobs = jobQueue.list(status as any).filter(j => j.type === 'pipeline');

    const response: ApiResponse = {
      success: true,
      data: {
        jobs: jobs.map(j => ({
          jobId: j.id,
          status: j.status,
          progress: j.progress,
          createdAt: j.createdAt.toISOString(),
          completedAt: j.completedAt?.toISOString(),
          statusUrl: `/api/v1/pipeline/status/${j.id}`,
        })),
        count: jobs.length,
        stats: jobQueue.stats(),
      },
      metadata: {
        requestId: req.requestId || 'unknown',
        processingTimeMs: Date.now() - startTime,
        timestamp: new Date().toISOString(),
      },
    };

    res.json(response);
  }
);

/**
 * DELETE /pipeline/jobs/:jobId
 * Delete a completed/failed job (admin only)
 */
router.delete(
  '/jobs/:jobId',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireRole('admin', 'superadmin'),
  (req: Request, res: Response): void => {
    const startTime = Date.now();
    const jobId = req.params.jobId as string;

    const job = jobQueue.get(jobId);

    if (!job) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'JOB_NOT_FOUND',
          message: `Job not found: ${jobId}`,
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

    if (job.status === 'running' || job.status === 'pending') {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'JOB_IN_PROGRESS',
          message: 'Cannot delete a job that is still in progress',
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

    jobQueue.delete(jobId);

    const response: ApiResponse = {
      success: true,
      data: {
        deleted: true,
        jobId,
      },
      metadata: {
        requestId: req.requestId || 'unknown',
        processingTimeMs: Date.now() - startTime,
        timestamp: new Date().toISOString(),
      },
    };

    res.json(response);
  }
);

export default router;

