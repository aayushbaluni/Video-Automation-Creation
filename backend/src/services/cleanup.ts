/**
 * Asset Cleanup Service
 * Manages lifecycle of temporary files, rendered videos, and cleanup strategies
 */

import { unlink, rm, readdir, stat } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

export interface CleanupOptions {
  /** Delete the final rendered video */
  deleteVideo?: boolean;
  /** Delete temporary files (audio, processed scenes, etc.) */
  deleteTempFiles?: boolean;
  /** Delete cached images used in the video */
  deleteCachedImages?: boolean;
  /** Keep files if uploaded to S3 */
  keepLocalIfS3?: boolean;
}

export interface CleanupResult {
  success: boolean;
  deletedFiles: string[];
  errors: string[];
  spaceSaved: number; // in bytes
}

class CleanupService {
  private readonly tempDir = config.paths.temp;
  private readonly outputDir = config.paths.output;
  private readonly cacheDir = config.cache.images.dir;

  /**
   * Clean up assets after video generation completes
   * Strategy depends on whether S3 upload is enabled
   */
  async cleanupAfterGeneration(
    videoPath: string,
    s3Uploaded: boolean,
    options: CleanupOptions = {}
  ): Promise<CleanupResult> {
    const result: CleanupResult = {
      success: true,
      deletedFiles: [],
      errors: [],
      spaceSaved: 0,
    };

    try {
      // Default strategy: clean temp files always, keep video locally if no S3
      const shouldDeleteVideo = options.deleteVideo ?? (s3Uploaded && options.keepLocalIfS3 !== false);
      const shouldDeleteTemp = options.deleteTempFiles ?? true;
      const shouldDeleteCache = options.deleteCachedImages ?? false;

      // 1. Delete temporary files (always safe to delete)
      if (shouldDeleteTemp) {
        const tempResult = await this.cleanTempDirectory();
        result.deletedFiles.push(...tempResult.deletedFiles);
        result.spaceSaved += tempResult.spaceSaved;
        if (tempResult.errors.length > 0) {
          result.errors.push(...tempResult.errors);
        }
      }

      // 2. Delete the rendered video if uploaded to S3
      if (shouldDeleteVideo && videoPath && existsSync(videoPath)) {
        try {
          const stats = await stat(videoPath);
          await unlink(videoPath);
          result.deletedFiles.push(videoPath);
          result.spaceSaved += stats.size;
          logger.info(`Deleted local video (uploaded to S3): ${videoPath}`);
        } catch (error) {
          const msg = `Failed to delete video ${videoPath}: ${error}`;
          result.errors.push(msg);
          logger.warn(msg);
        }
      }

      // 3. Optionally clean image cache
      if (shouldDeleteCache) {
        const cacheResult = await this.cleanImageCache();
        result.deletedFiles.push(...cacheResult.deletedFiles);
        result.spaceSaved += cacheResult.spaceSaved;
        if (cacheResult.errors.length > 0) {
          result.errors.push(...cacheResult.errors);
        }
      }

      logger.info('Post-generation cleanup complete', {
        filesDeleted: result.deletedFiles.length,
        spaceSaved: `${(result.spaceSaved / 1024 / 1024).toFixed(2)} MB`,
        errors: result.errors.length,
      });
    } catch (error) {
      result.success = false;
      const msg = `Cleanup failed: ${error}`;
      result.errors.push(msg);
      logger.error(msg);
    }

    return result;
  }

  /**
   * Clean the temp directory
   * Removes all temporary processing files (audio, processed scenes, etc.)
   */
  async cleanTempDirectory(): Promise<CleanupResult> {
    const result: CleanupResult = {
      success: true,
      deletedFiles: [],
      errors: [],
      spaceSaved: 0,
    };

    try {
      if (!existsSync(this.tempDir)) {
        return result;
      }

      const files = await readdir(this.tempDir);

      for (const file of files) {
        const filePath = join(this.tempDir, file);
        try {
          const stats = await stat(filePath);
          
          if (stats.isFile()) {
            await unlink(filePath);
            result.deletedFiles.push(filePath);
            result.spaceSaved += stats.size;
          } else if (stats.isDirectory()) {
            await rm(filePath, { recursive: true, force: true });
            result.deletedFiles.push(filePath);
          }
        } catch (error) {
          const msg = `Failed to delete ${filePath}: ${error}`;
          result.errors.push(msg);
          logger.warn(msg);
        }
      }

      logger.debug(`Cleaned temp directory: ${result.deletedFiles.length} files, ${(result.spaceSaved / 1024 / 1024).toFixed(2)} MB`);
    } catch (error) {
      result.success = false;
      result.errors.push(`Failed to clean temp directory: ${error}`);
      logger.error(`Failed to clean temp directory:`, error);
    }

    return result;
  }

  /**
   * Clean the output directory of old videos
   * Keeps videos based on retention policy
   */
  async cleanOutputDirectory(retentionHours: number = 24): Promise<CleanupResult> {
    const result: CleanupResult = {
      success: true,
      deletedFiles: [],
      errors: [],
      spaceSaved: 0,
    };

    try {
      if (!existsSync(this.outputDir)) {
        return result;
      }

      const files = await readdir(this.outputDir);
      const now = Date.now();
      const retentionMs = retentionHours * 60 * 60 * 1000;

      for (const file of files) {
        const filePath = join(this.outputDir, file);
        
        try {
          const stats = await stat(filePath);
          
          // Skip if not a file
          if (!stats.isFile()) continue;
          
          // Skip log files
          if (file.endsWith('.log')) continue;

          const age = now - stats.mtimeMs;
          
          // Delete if older than retention period
          if (age > retentionMs) {
            await unlink(filePath);
            result.deletedFiles.push(filePath);
            result.spaceSaved += stats.size;
            logger.debug(`Deleted old video: ${file} (age: ${(age / 1000 / 60 / 60).toFixed(1)}h)`);
          }
        } catch (error) {
          const msg = `Failed to process ${filePath}: ${error}`;
          result.errors.push(msg);
          logger.warn(msg);
        }
      }

      if (result.deletedFiles.length > 0) {
        logger.info(`Cleaned output directory: ${result.deletedFiles.length} old videos, ${(result.spaceSaved / 1024 / 1024).toFixed(2)} MB freed`);
      }
    } catch (error) {
      result.success = false;
      result.errors.push(`Failed to clean output directory: ${error}`);
      logger.error(`Failed to clean output directory:`, error);
    }

    return result;
  }

  /**
   * Clean expired image cache
   * Removes cached images older than TTL
   */
  async cleanImageCache(maxAgeHours?: number): Promise<CleanupResult> {
    const result: CleanupResult = {
      success: true,
      deletedFiles: [],
      errors: [],
      spaceSaved: 0,
    };

    try {
      if (!existsSync(this.cacheDir)) {
        return result;
      }

      const ttlHours = maxAgeHours ?? config.cache.images.ttlHours;
      const files = await readdir(this.cacheDir);
      const now = Date.now();
      const maxAgeMs = ttlHours * 60 * 60 * 1000;

      for (const file of files) {
        const filePath = join(this.cacheDir, file);
        
        try {
          const stats = await stat(filePath);
          
          if (!stats.isFile()) continue;

          const age = now - stats.mtimeMs;
          
          if (age > maxAgeMs) {
            await unlink(filePath);
            result.deletedFiles.push(filePath);
            result.spaceSaved += stats.size;
          }
        } catch (error) {
          const msg = `Failed to delete cached image ${filePath}: ${error}`;
          result.errors.push(msg);
          logger.warn(msg);
        }
      }

      if (result.deletedFiles.length > 0) {
        logger.info(`Cleaned image cache: ${result.deletedFiles.length} old images, ${(result.spaceSaved / 1024 / 1024).toFixed(2)} MB freed`);
      }
    } catch (error) {
      result.success = false;
      result.errors.push(`Failed to clean image cache: ${error}`);
      logger.error(`Failed to clean image cache:`, error);
    }

    return result;
  }

  /**
   * Get disk usage statistics
   */
  async getDiskUsage(): Promise<{
    temp: { files: number; size: number };
    output: { files: number; size: number };
    cache: { files: number; size: number };
    total: { files: number; size: number };
  }> {
    const usage = {
      temp: { files: 0, size: 0 },
      output: { files: 0, size: 0 },
      cache: { files: 0, size: 0 },
      total: { files: 0, size: 0 },
    };

    const getDirSize = async (dir: string) => {
      let files = 0;
      let size = 0;
      
      if (!existsSync(dir)) return { files, size };
      
      try {
        const items = await readdir(dir);
        for (const item of items) {
          const itemPath = join(dir, item);
          const stats = await stat(itemPath);
          if (stats.isFile()) {
            files++;
            size += stats.size;
          }
        }
      } catch (error) {
        logger.warn(`Failed to get size for ${dir}:`, error);
      }
      
      return { files, size };
    };

    usage.temp = await getDirSize(this.tempDir);
    usage.output = await getDirSize(this.outputDir);
    usage.cache = await getDirSize(this.cacheDir);
    
    usage.total.files = usage.temp.files + usage.output.files + usage.cache.files;
    usage.total.size = usage.temp.size + usage.output.size + usage.cache.size;

    return usage;
  }

  /**
   * Start periodic cleanup jobs
   */
  startPeriodicCleanup(): void {
    // Clean temp directory every hour
    setInterval(async () => {
      logger.debug('Running periodic temp cleanup...');
      await this.cleanTempDirectory();
    }, 60 * 60 * 1000);

    // Clean old videos from output directory every 6 hours
    setInterval(async () => {
      logger.debug('Running periodic output cleanup...');
      const retentionHours = config.jobs.assetRetentionHours || 24;
      await this.cleanOutputDirectory(retentionHours);
    }, 6 * 60 * 60 * 1000);

    // Clean expired image cache every 24 hours
    setInterval(async () => {
      logger.debug('Running periodic cache cleanup...');
      await this.cleanImageCache();
    }, 24 * 60 * 60 * 1000);

    logger.info('Periodic cleanup jobs started');
  }
}

// Export singleton
export const cleanupService = new CleanupService();




