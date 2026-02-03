/**
 * In-Memory Job Queue for Async Operations
 */

import { EventEmitter } from 'events';
import { nanoid } from 'nanoid';
import axios from 'axios';
import { createHmac } from 'crypto';
import { logger } from '../../utils/logger.js';
import { config } from '../../config/index.js';
import { Job, JobStatus, JobProgress, ApiError } from '../types/index.js';

/**
 * Pipeline steps for progress tracking
 */
export const PIPELINE_STEPS = [
  { id: 'script', name: 'Generating Script', weight: 15 },
  { id: 'audio', name: 'Creating Voiceover', weight: 20 },
  { id: 'media', name: 'Fetching Media', weight: 25 },
  { id: 'render', name: 'Rendering Video', weight: 30 },
  { id: 'upload', name: 'Uploading to YouTube', weight: 10 },
] as const;

export type PipelineStepId = typeof PIPELINE_STEPS[number]['id'];

/**
 * Job Queue Events
 */
export interface JobQueueEvents {
  'job:created': (job: Job) => void;
  'job:started': (job: Job) => void;
  'job:progress': (job: Job, progress: JobProgress) => void;
  'job:completed': (job: Job) => void;
  'job:failed': (job: Job, error: ApiError) => void;
}

/**
 * Job Queue Manager
 */
class JobQueue extends EventEmitter {
  private jobs: Map<string, Job> = new Map();
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor() {
    super();
    this.startCleanup();
  }

  /**
   * Create a new job
   */
  create<T>(
    type: string,
    input: Record<string, unknown>,
    options?: {
      userId?: string;
      webhookUrl?: string;
      webhookSecret?: string;
    }
  ): Job<T> {
    const job: Job<T> = {
      id: `job_${nanoid(16)}`,
      userId: options?.userId,
      status: 'pending',
      type,
      input,
      createdAt: new Date(),
      webhookUrl: options?.webhookUrl,
      webhookSecret: options?.webhookSecret,
    };

    this.jobs.set(job.id, job);
    this.emit('job:created', job);
    
    logger.info('Job created', { jobId: job.id, type });
    
    return job;
  }

  /**
   * Get a job by ID
   */
  get<T>(jobId: string): Job<T> | undefined {
    return this.jobs.get(jobId) as Job<T> | undefined;
  }

  /**
   * List all jobs (optionally filtered by status)
   */
  list(status?: JobStatus): Job[] {
    const jobs = Array.from(this.jobs.values());
    if (status) {
      return jobs.filter(j => j.status === status);
    }
    return jobs;
  }

  /**
   * Start a job
   */
  start(jobId: string): void {
    const job = this.jobs.get(jobId);
    if (!job) return;

    job.status = 'running';
    job.startedAt = new Date();
    
    this.emit('job:started', job);
    logger.info('Job started', { jobId });
  }

  /**
   * Update job progress with detailed step info
   */
  updateProgress(
    jobId: string, 
    stepId: PipelineStepId, 
    stepProgress: number = 0,
    message?: string
  ): void {
    const job = this.jobs.get(jobId);
    if (!job) return;

    const stepIndex = PIPELINE_STEPS.findIndex(s => s.id === stepId);
    if (stepIndex === -1) return;

    const step = PIPELINE_STEPS[stepIndex]!;
    
    // Calculate overall percentage based on step weights
    let percentBefore = 0;
    for (let i = 0; i < stepIndex; i++) {
      const prevStep = PIPELINE_STEPS[i];
      if (prevStep) {
        percentBefore += prevStep.weight;
      }
    }
    
    const stepContribution = (stepProgress / 100) * step.weight;
    const overallPercent = Math.min(100, Math.round(percentBefore + stepContribution));

    job.progress = {
      percent: overallPercent,
      step: stepIndex + 1,
      totalSteps: PIPELINE_STEPS.length,
      currentStep: step.name,
      message: message || step.name,
    };
    
    this.emit('job:progress', job, job.progress);
  }

  /**
   * Simple progress update (legacy)
   */
  setProgress(jobId: string, percent: number, message?: string): void {
    const job = this.jobs.get(jobId);
    if (!job) return;

    job.progress = {
      percent: Math.min(100, Math.max(0, percent)),
      step: 0,
      totalSteps: 0,
      currentStep: 'Processing',
      message: message || 'Processing...',
    };
    
    this.emit('job:progress', job, job.progress);
  }

  /**
   * Complete a job with result
   */
  async complete<T>(jobId: string, result: T): Promise<void> {
    const job = this.jobs.get(jobId) as Job<T> | undefined;
    if (!job) return;

    job.status = 'completed';
    job.result = result;
    job.completedAt = new Date();
    job.progress = {
      percent: 100,
      step: PIPELINE_STEPS.length,
      totalSteps: PIPELINE_STEPS.length,
      currentStep: 'Complete',
      message: 'Video generated successfully!',
    };

    this.emit('job:completed', job);
    logger.info('Job completed', { jobId });

    // Send webhook if configured
    if (job.webhookUrl) {
      await this.sendWebhook(job);
    }
  }

  /**
   * Fail a job with error
   */
  async fail(jobId: string, error: ApiError): Promise<void> {
    const job = this.jobs.get(jobId);
    if (!job) return;

    job.status = 'failed';
    job.error = error;
    job.completedAt = new Date();

    this.emit('job:failed', job, error);
    logger.error('Job failed', { jobId, error: error.message });

    // Send webhook if configured
    if (job.webhookUrl) {
      await this.sendWebhook(job);
    }
  }

  /**
   * Delete a job
   */
  delete(jobId: string): boolean {
    return this.jobs.delete(jobId);
  }

  /**
   * Send webhook notification
   */
  private async sendWebhook(job: Job): Promise<void> {
    if (!job.webhookUrl) return;

    const payload = {
      event: job.status === 'completed' ? 'job.completed' : 'job.failed',
      jobId: job.id,
      type: job.type,
      status: job.status,
      result: job.result,
      error: job.error,
      createdAt: job.createdAt.toISOString(),
      completedAt: job.completedAt?.toISOString(),
    };

    const payloadString = JSON.stringify(payload);

    // Create HMAC signature if secret is provided
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Webhook-Event': payload.event,
      'X-Job-Id': job.id,
    };

    if (job.webhookSecret) {
      const signature = createHmac('sha256', job.webhookSecret)
        .update(payloadString)
        .digest('hex');
      headers['X-Webhook-Signature'] = `sha256=${signature}`;
    }

    // Retry logic
    for (let attempt = 0; attempt < config.webhooks.retryCount; attempt++) {
      try {
        await axios.post(job.webhookUrl, payload, {
          headers,
          timeout: config.webhooks.timeoutMs,
        });
        
        logger.info('Webhook sent successfully', { 
          jobId: job.id, 
          url: job.webhookUrl,
          attempt: attempt + 1,
        });
        return;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        logger.warn('Webhook failed', { 
          jobId: job.id, 
          url: job.webhookUrl,
          attempt: attempt + 1,
          error: errorMessage,
        });
        
        // Wait before retry (exponential backoff)
        if (attempt < config.webhooks.retryCount - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, attempt)));
        }
      }
    }

    logger.error('Webhook failed after all retries', { 
      jobId: job.id, 
      url: job.webhookUrl,
    });
  }

  /**
   * Start periodic cleanup of old jobs
   */
  private startCleanup(): void {
    // Run every hour
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 60 * 60 * 1000);
  }

  /**
   * Clean up old completed/failed jobs
   */
  private cleanup(): void {
    const retentionMs = config.jobs.retentionHours * 60 * 60 * 1000;
    const cutoff = new Date(Date.now() - retentionMs);
    let cleaned = 0;

    for (const [id, job] of this.jobs) {
      if (
        (job.status === 'completed' || job.status === 'failed') &&
        job.completedAt &&
        job.completedAt < cutoff
      ) {
        this.jobs.delete(id);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.info('Cleaned up old jobs', { count: cleaned });
    }
  }

  /**
   * Stop the cleanup interval
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
  }

  /**
   * Get queue statistics
   */
  stats(): {
    total: number;
    pending: number;
    running: number;
    completed: number;
    failed: number;
  } {
    const jobs = Array.from(this.jobs.values());
    return {
      total: jobs.length,
      pending: jobs.filter(j => j.status === 'pending').length,
      running: jobs.filter(j => j.status === 'running').length,
      completed: jobs.filter(j => j.status === 'completed').length,
      failed: jobs.filter(j => j.status === 'failed').length,
    };
  }
}

// Export singleton instance
export const jobQueue = new JobQueue();

