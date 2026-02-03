/**
 * Cleanup Management Routes
 * Admin endpoints for managing storage and cleanup operations
 */

import { Router } from 'express';
import type { Request, Response } from 'express';
import { cleanupService } from '../../services/cleanup.js';
import { sessionAuth, requireRole } from '../middleware/sessionAuth.js';
import { logger } from '../../utils/logger.js';
import type { ApiResponse } from '../types/index.js';

const router = Router();

/**
 * GET /cleanup/stats
 * Get current disk usage statistics
 */
router.get(
  '/stats',
  sessionAuth(),
  requireRole('admin', 'superadmin'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const stats = await cleanupService.getDiskUsage();
      
      const response: ApiResponse = {
        success: true,
        data: {
          temp: {
            files: stats.temp.files,
            size: stats.temp.size,
            sizeMB: (stats.temp.size / 1024 / 1024).toFixed(2),
          },
          output: {
            files: stats.output.files,
            size: stats.output.size,
            sizeMB: (stats.output.size / 1024 / 1024).toFixed(2),
          },
          cache: {
            files: stats.cache.files,
            size: stats.cache.size,
            sizeMB: (stats.cache.size / 1024 / 1024).toFixed(2),
          },
          total: {
            files: stats.total.files,
            size: stats.total.size,
            sizeMB: (stats.total.size / 1024 / 1024).toFixed(2),
          },
        },
      };
      
      res.json(response);
    } catch (error) {
      logger.error('Failed to get cleanup stats', { error });
      res.status(500).json({
        success: false,
        error: {
          code: 'STATS_ERROR',
          message: 'Failed to retrieve storage statistics',
        },
      });
    }
  }
);

/**
 * POST /cleanup/temp
 * Manually trigger temp directory cleanup
 */
router.post(
  '/temp',
  sessionAuth(),
  requireRole('admin', 'superadmin'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await cleanupService.cleanTempDirectory();
      
      const response: ApiResponse = {
        success: true,
        data: {
          filesDeleted: result.deletedFiles.length,
          spaceSaved: result.spaceSaved,
          spaceSavedMB: (result.spaceSaved / 1024 / 1024).toFixed(2),
          errors: result.errors,
        },
        message: `Cleaned ${result.deletedFiles.length} files, freed ${(result.spaceSaved / 1024 / 1024).toFixed(2)} MB`,
      };
      
      res.json(response);
    } catch (error) {
      logger.error('Failed to clean temp directory', { error });
      res.status(500).json({
        success: false,
        error: {
          code: 'CLEANUP_ERROR',
          message: 'Failed to clean temporary directory',
        },
      });
    }
  }
);

/**
 * POST /cleanup/output
 * Clean old videos from output directory
 */
router.post(
  '/output',
  sessionAuth(),
  requireRole('admin', 'superadmin'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const retentionHours = req.body.retentionHours || 24;
      
      if (typeof retentionHours !== 'number' || retentionHours < 0) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_RETENTION',
            message: 'retentionHours must be a positive number',
          },
        });
        return;
      }
      
      const result = await cleanupService.cleanOutputDirectory(retentionHours);
      
      const response: ApiResponse = {
        success: true,
        data: {
          filesDeleted: result.deletedFiles.length,
          spaceSaved: result.spaceSaved,
          spaceSavedMB: (result.spaceSaved / 1024 / 1024).toFixed(2),
          retentionHours,
          errors: result.errors,
        },
        message: `Cleaned ${result.deletedFiles.length} old videos, freed ${(result.spaceSaved / 1024 / 1024).toFixed(2)} MB`,
      };
      
      res.json(response);
    } catch (error) {
      logger.error('Failed to clean output directory', { error });
      res.status(500).json({
        success: false,
        error: {
          code: 'CLEANUP_ERROR',
          message: 'Failed to clean output directory',
        },
      });
    }
  }
);

/**
 * POST /cleanup/cache
 * Clean expired image cache
 */
router.post(
  '/cache',
  sessionAuth(),
  requireRole('admin', 'superadmin'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const maxAgeHours = req.body.maxAgeHours;
      
      if (maxAgeHours !== undefined && (typeof maxAgeHours !== 'number' || maxAgeHours < 0)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_AGE',
            message: 'maxAgeHours must be a positive number',
          },
        });
        return;
      }
      
      const result = await cleanupService.cleanImageCache(maxAgeHours);
      
      const response: ApiResponse = {
        success: true,
        data: {
          filesDeleted: result.deletedFiles.length,
          spaceSaved: result.spaceSaved,
          spaceSavedMB: (result.spaceSaved / 1024 / 1024).toFixed(2),
          maxAgeHours: maxAgeHours || 'default',
          errors: result.errors,
        },
        message: `Cleaned ${result.deletedFiles.length} cached images, freed ${(result.spaceSaved / 1024 / 1024).toFixed(2)} MB`,
      };
      
      res.json(response);
    } catch (error) {
      logger.error('Failed to clean image cache', { error });
      res.status(500).json({
        success: false,
        error: {
          code: 'CLEANUP_ERROR',
          message: 'Failed to clean image cache',
        },
      });
    }
  }
);

/**
 * POST /cleanup/all
 * Run all cleanup operations
 */
router.post(
  '/all',
  sessionAuth(),
  requireRole('admin', 'superadmin'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const tempResult = await cleanupService.cleanTempDirectory();
      const outputResult = await cleanupService.cleanOutputDirectory(24);
      const cacheResult = await cleanupService.cleanImageCache();
      
      const totalFiles = tempResult.deletedFiles.length + 
                        outputResult.deletedFiles.length + 
                        cacheResult.deletedFiles.length;
      const totalSpace = tempResult.spaceSaved + 
                        outputResult.spaceSaved + 
                        cacheResult.spaceSaved;
      const allErrors = [
        ...tempResult.errors,
        ...outputResult.errors,
        ...cacheResult.errors,
      ];
      
      const response: ApiResponse = {
        success: true,
        data: {
          totalFilesDeleted: totalFiles,
          totalSpaceSaved: totalSpace,
          totalSpaceSavedMB: (totalSpace / 1024 / 1024).toFixed(2),
          breakdown: {
            temp: {
              files: tempResult.deletedFiles.length,
              spaceMB: (tempResult.spaceSaved / 1024 / 1024).toFixed(2),
            },
            output: {
              files: outputResult.deletedFiles.length,
              spaceMB: (outputResult.spaceSaved / 1024 / 1024).toFixed(2),
            },
            cache: {
              files: cacheResult.deletedFiles.length,
              spaceMB: (cacheResult.spaceSaved / 1024 / 1024).toFixed(2),
            },
          },
          errors: allErrors,
        },
        message: `Full cleanup complete: ${totalFiles} files deleted, ${(totalSpace / 1024 / 1024).toFixed(2)} MB freed`,
      };
      
      res.json(response);
    } catch (error) {
      logger.error('Failed to run full cleanup', { error });
      res.status(500).json({
        success: false,
        error: {
          code: 'CLEANUP_ERROR',
          message: 'Failed to run full cleanup',
        },
      });
    }
  }
);

export default router;

