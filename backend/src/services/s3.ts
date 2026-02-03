/**
 * AWS S3 Upload Service
 * Handles video uploads to S3 and generates public/signed URLs
 */

import { S3Client, PutObjectCommand, GetObjectCommand, HeadObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';
import { createReadStream, statSync } from 'fs';
import { basename, extname } from 'path';
import { nanoid } from 'nanoid';

export interface S3UploadResult {
  success: boolean;
  key?: string;
  url?: string;
  bucket?: string;
  size?: number;
  contentType?: string;
  error?: string;
}

export interface S3Config {
  enabled: boolean;
  accessKeyId?: string;
  secretAccessKey?: string;
  bucket?: string;
  region: string;
  endpoint?: string;
  cloudfrontUrl?: string;
}

class S3Service {
  private client: S3Client | null = null;
  private config: S3Config;
  private initialized = false;

  constructor() {
    this.config = config.s3;
  }

  /**
   * Initialize the S3 client (lazy initialization)
   */
  private initialize(): boolean {
    if (this.initialized) return this.client !== null;

    this.initialized = true;

    if (!this.config.enabled) {
      logger.debug('S3 uploads disabled (ENABLE_S3_UPLOAD=false)');
      return false;
    }

    if (!this.config.accessKeyId || !this.config.secretAccessKey || !this.config.bucket) {
      logger.warn('S3 configuration incomplete - missing credentials or bucket name');
      return false;
    }

    try {
      const clientConfig: ConstructorParameters<typeof S3Client>[0] = {
        region: this.config.region,
        credentials: {
          accessKeyId: this.config.accessKeyId,
          secretAccessKey: this.config.secretAccessKey,
        },
      };

      // Support custom endpoints (MinIO, Cloudflare R2, etc.)
      if (this.config.endpoint) {
        clientConfig.endpoint = this.config.endpoint;
        clientConfig.forcePathStyle = true;
      }

      this.client = new S3Client(clientConfig);
      logger.info(`S3 client initialized: bucket=${this.config.bucket}, region=${this.config.region}`);
      return true;
    } catch (error) {
      logger.error('Failed to initialize S3 client:', error);
      return false;
    }
  }

  /**
   * Check if S3 uploads are enabled and properly configured
   */
  isEnabled(): boolean {
    return this.initialize();
  }

  /**
   * Generate a unique S3 key for a video file
   */
  private generateKey(originalFilename: string, userId?: string): string {
    const ext = extname(originalFilename) || '.mp4';
    const baseName = basename(originalFilename, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .substring(0, 50);
    const uniqueId = nanoid(8);
    const timestamp = Date.now();
    
    // Organize by user if provided
    if (userId) {
      return `videos/${userId}/${baseName}_${timestamp}_${uniqueId}${ext}`;
    }
    
    return `videos/${baseName}_${timestamp}_${uniqueId}${ext}`;
  }

  /**
   * Get the public URL for an S3 object
   */
  private getPublicUrl(key: string): string {
    // Use CloudFront if configured
    if (this.config.cloudfrontUrl) {
      const cfUrl = this.config.cloudfrontUrl.replace(/\/$/, '');
      return `${cfUrl}/${key}`;
    }

    // Use custom endpoint if configured
    if (this.config.endpoint) {
      const endpoint = this.config.endpoint.replace(/\/$/, '');
      return `${endpoint}/${this.config.bucket}/${key}`;
    }

    // Standard S3 URL
    return `https://${this.config.bucket}.s3.${this.config.region}.amazonaws.com/${key}`;
  }

  /**
   * Upload a video file to S3
   */
  async uploadVideo(
    filePath: string,
    options?: {
      userId?: string;
      metadata?: Record<string, string>;
      contentType?: string;
    }
  ): Promise<S3UploadResult> {
    if (!this.initialize() || !this.client) {
      return {
        success: false,
        error: 'S3 uploads not configured or disabled',
      };
    }

    try {
      // Get file stats
      const stats = statSync(filePath);
      const filename = basename(filePath);
      const key = this.generateKey(filename, options?.userId);
      const contentType = options?.contentType || 'video/mp4';

      logger.info(`Uploading video to S3: ${filename} → s3://${this.config.bucket}/${key}`);

      // Use multipart upload for large files
      const fileStream = createReadStream(filePath);
      
      const upload = new Upload({
        client: this.client,
        params: {
          Bucket: this.config.bucket!,
          Key: key,
          Body: fileStream,
          ContentType: contentType,
          Metadata: {
            'original-filename': filename,
            'upload-timestamp': new Date().toISOString(),
            ...options?.metadata,
          },
          // Make publicly readable (ensure bucket policy allows this)
          ACL: 'public-read',
        },
        // Progress callback
        leavePartsOnError: false,
      });

      // Track upload progress
      upload.on('httpUploadProgress', (progress) => {
        if (progress.loaded && progress.total) {
          const percent = Math.round((progress.loaded / progress.total) * 100);
          logger.debug(`S3 upload progress: ${percent}% (${progress.loaded}/${progress.total} bytes)`);
        }
      });

      await upload.done();

      const url = this.getPublicUrl(key);
      
      logger.info(`✓ Video uploaded to S3: ${url}`);

      return {
        success: true,
        key,
        url,
        bucket: this.config.bucket,
        size: stats.size,
        contentType,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`S3 upload failed: ${errorMessage}`);
      
      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Check if a file exists in S3
   */
  async fileExists(key: string): Promise<boolean> {
    if (!this.initialize() || !this.client) {
      return false;
    }

    try {
      await this.client.send(
        new HeadObjectCommand({
          Bucket: this.config.bucket!,
          Key: key,
        })
      );
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Delete a file from S3
   */
  async deleteFile(key: string): Promise<boolean> {
    if (!this.initialize() || !this.client) {
      return false;
    }

    try {
      await this.client.send(
        new DeleteObjectCommand({
          Bucket: this.config.bucket!,
          Key: key,
        })
      );
      logger.info(`Deleted S3 object: ${key}`);
      return true;
    } catch (error) {
      logger.error(`Failed to delete S3 object: ${key}`, error);
      return false;
    }
  }

  /**
   * Get S3 configuration status (for health checks)
   */
  getStatus(): {
    enabled: boolean;
    configured: boolean;
    bucket?: string;
    region?: string;
    cloudfrontUrl?: string;
  } {
    return {
      enabled: this.config.enabled,
      configured: this.isEnabled(),
      bucket: this.config.bucket,
      region: this.config.region,
      cloudfrontUrl: this.config.cloudfrontUrl,
    };
  }
}

// Export singleton instance
export const s3Service = new S3Service();

