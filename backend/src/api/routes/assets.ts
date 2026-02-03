/**
 * Asset Management Routes
 */

import { Router, Request, Response, NextFunction } from 'express';
import { createReadStream, statSync } from 'fs';
import { basename } from 'path';
import { hybridAuth, requireScope } from '../middleware/apiKeyAuth.js';
import { assetStore } from '../queue/assetStore.js';
import { ApiResponse, AssetType } from '../types/index.js';

const router = Router();

/**
 * GET /assets
 * List all assets
 */
router.get(
  '/',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('admin'),
  (req: Request, res: Response): void => {
    const startTime = Date.now();
    const type = req.query.type as AssetType | undefined;

    const assets = assetStore.list(type);

    const response: ApiResponse = {
      success: true,
      data: {
        assets: assets.map(a => ({
          id: a.id,
          type: a.type,
          metadata: a.metadata,
          createdAt: a.createdAt.toISOString(),
          expiresAt: a.expiresAt.toISOString(),
        })),
        count: assets.length,
        stats: assetStore.stats(),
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
 * GET /assets/:assetId
 * Get asset details
 */
router.get(
  '/:assetId',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('pipeline'),
  async (req: Request, res: Response): Promise<void> => {
    const startTime = Date.now();
    const assetId = req.params.assetId as string;

    const asset = assetStore.get(assetId);

    if (!asset) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'ASSET_NOT_FOUND',
          message: `Asset not found: ${assetId}`,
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

    const exists = await assetStore.exists(assetId);

    const response: ApiResponse = {
      success: true,
      data: {
        id: asset.id,
        type: asset.type,
        metadata: asset.metadata,
        exists,
        createdAt: asset.createdAt.toISOString(),
        expiresAt: asset.expiresAt.toISOString(),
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
 * GET /assets/:assetId/download
 * Download an asset file
 */
router.get(
  '/:assetId/download',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('pipeline'),
  async (req: Request, res: Response): Promise<void> => {
    const assetId = req.params.assetId as string;

    const asset = assetStore.get(assetId);

    if (!asset) {
      res.status(404).json({
        success: false,
        error: {
          code: 'ASSET_NOT_FOUND',
          message: `Asset not found: ${assetId}`,
        },
      });
      return;
    }

    const exists = await assetStore.exists(assetId);
    if (!exists) {
      res.status(404).json({
        success: false,
        error: {
          code: 'ASSET_FILE_NOT_FOUND',
          message: 'Asset file no longer exists',
        },
      });
      return;
    }

    // Get file stats
    const stats = statSync(asset.path);
    const filename = basename(asset.path);

    // Set headers
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', stats.size);
    
    // Set content type based on asset type
    const contentTypes: Record<AssetType, string> = {
      script: 'application/json',
      audio: 'audio/mpeg',
      image: 'image/png',
      video: 'video/mp4',
      rendered: 'video/mp4',
    };
    res.setHeader('Content-Type', contentTypes[asset.type] || 'application/octet-stream');

    // Stream the file
    const stream = createReadStream(asset.path);
    stream.pipe(res);
  }
);

/**
 * POST /assets/:assetId/extend
 * Extend asset expiration
 */
router.post(
  '/:assetId/extend',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('admin'),
  (req: Request, res: Response): void => {
    const startTime = Date.now();
    const assetId = req.params.assetId as string;
    const hours = parseInt(req.body.hours as string) || 2;

    const success = assetStore.extend(assetId, hours);

    if (!success) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'ASSET_NOT_FOUND',
          message: `Asset not found: ${assetId}`,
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

    const asset = assetStore.get(assetId);

    const response: ApiResponse = {
      success: true,
      data: {
        id: assetId,
        newExpiresAt: asset?.expiresAt.toISOString(),
        extendedByHours: hours,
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
 * DELETE /assets/:assetId
 * Delete an asset
 */
router.delete(
  '/:assetId',
  hybridAuth({ sessionRequired: true, apiKeyRequired: true }),
  requireScope('admin'),
  async (req: Request, res: Response): Promise<void> => {
    const startTime = Date.now();
    const assetId = req.params.assetId as string;

    const deleted = await assetStore.delete(assetId);

    if (!deleted) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'ASSET_NOT_FOUND',
          message: `Asset not found: ${assetId}`,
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

    const response: ApiResponse = {
      success: true,
      data: {
        deleted: true,
        assetId,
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

