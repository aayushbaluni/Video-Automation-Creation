/**
 * API Key Management Routes
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { sessionAuth, requireVerifiedEmail } from '../middleware/sessionAuth.js';
import * as keyService from '../../services/keyService.js';
import { getKeyStats } from '../../services/usageService.js';
import { logger } from '../../utils/logger.js';

const router = Router();

// All routes require authentication
router.use(sessionAuth());

// Validation schemas
const createKeySchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  scopes: z.array(z.string()).min(1, 'At least one scope is required'),
  rateLimit: z.number().min(1).max(10000).optional(),
  expiresAt: z.string().datetime().optional().transform(val => val ? new Date(val) : undefined),
  isTest: z.boolean().optional(),
});

const updateKeySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  scopes: z.array(z.string()).min(1).optional(),
  rateLimit: z.number().min(1).max(10000).optional(),
  expiresAt: z.string().datetime().nullable().optional().transform(val => {
    if (val === null) return null;
    if (val) return new Date(val);
    return undefined;
  }),
});

/**
 * GET /keys - List user's API keys
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const keys = await keyService.getUserKeys(req.userId!);
    
    // Get usage stats for each key
    const keysWithStats = await Promise.all(
      keys.map(async (key) => {
        const stats = await getKeyStats(key.id);
        return {
          ...key,
          stats,
        };
      })
    );
    
    res.json({
      success: true,
      data: {
        keys: keysWithStats,
      },
    });
  } catch (error: any) {
    logger.error('Failed to list API keys', { error, userId: req.userId });
    res.status(500).json({
      success: false,
      error: 'Failed to list API keys',
    });
  }
});

/**
 * POST /keys - Create a new API key
 */
router.post('/', requireVerifiedEmail, async (req: Request, res: Response): Promise<void> => {
  try {
    const data = createKeySchema.parse(req.body);
    
    const result = await keyService.createKey(req.userId!, data.name, data.scopes, {
      rateLimit: data.rateLimit,
      expiresAt: data.expiresAt,
      isTest: data.isTest,
    });
    
    res.status(201).json({
      success: true,
      data: {
        key: result.key,
        secretKey: result.secretKey,
        warning: 'Save this secret key now. You won\'t be able to see it again!',
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.errors,
      });
      return;
    }
    
    logger.error('Failed to create API key', { 
      error: error?.message || String(error), 
      stack: error?.stack,
      userId: req.userId 
    });
    res.status(400).json({
      success: false,
      error: error?.message || 'Failed to create API key',
    });
  }
});

/**
 * GET /keys/:keyId - Get a specific API key
 */
router.get('/:keyId', async (req: Request, res: Response): Promise<void> => {
  const keyId = req.params.keyId as string;
  try {
    const key = await keyService.getKeyById(keyId, req.userId!);
    
    if (!key) {
      res.status(404).json({
        success: false,
        error: 'API key not found',
      });
      return;
    }
    
    const stats = await getKeyStats(key.id);
    
    res.json({
      success: true,
      data: {
        key: {
          ...key,
          stats,
        },
      },
    });
  } catch (error: any) {
    logger.error('Failed to get API key', { error, keyId: req.params.keyId });
    res.status(500).json({
      success: false,
      error: 'Failed to get API key',
    });
  }
});

/**
 * PATCH /keys/:keyId - Update an API key
 */
router.patch('/:keyId', async (req: Request, res: Response): Promise<void> => {
  const keyId = req.params.keyId as string;
  try {
    const data = updateKeySchema.parse(req.body);
    
    const key = await keyService.updateKey(keyId, req.userId!, {
      name: data.name,
      scopes: data.scopes,
      rateLimit: data.rateLimit,
      expiresAt: data.expiresAt,
    });
    
    if (!key) {
      res.status(404).json({
        success: false,
        error: 'API key not found',
      });
      return;
    }
    
    res.json({
      success: true,
      data: {
        key,
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.errors,
      });
      return;
    }
    
    logger.error('Failed to update API key', { error, keyId });
    res.status(500).json({
      success: false,
      error: 'Failed to update API key',
    });
  }
});

/**
 * DELETE /keys/:keyId - Revoke an API key
 */
router.delete('/:keyId', async (req: Request, res: Response): Promise<void> => {
  const keyId = req.params.keyId as string;
  try {
    const deleted = await keyService.revokeKey(keyId, req.userId!);
    
    if (!deleted) {
      res.status(404).json({
        success: false,
        error: 'API key not found',
      });
      return;
    }
    
    res.json({
      success: true,
      message: 'API key revoked successfully',
    });
  } catch (error: any) {
    logger.error('Failed to revoke API key', { error, keyId });
    res.status(500).json({
      success: false,
      error: 'Failed to revoke API key',
    });
  }
});

/**
 * POST /keys/:keyId/rotate - Rotate an API key
 */
router.post('/:keyId/rotate', requireVerifiedEmail, async (req: Request, res: Response): Promise<void> => {
  const keyId = req.params.keyId as string;
  try {
    const result = await keyService.rotateKey(keyId, req.userId!);
    
    if (!result) {
      res.status(404).json({
        success: false,
        error: 'API key not found',
      });
      return;
    }
    
    res.json({
      success: true,
      data: {
        key: result.key,
        secretKey: result.secretKey,
        warning: 'Save this new secret key now. The old key has been revoked.',
      },
    });
  } catch (error: any) {
    logger.error('Failed to rotate API key', { error, keyId });
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to rotate API key',
    });
  }
});

/**
 * GET /keys/scopes/available - List available scopes
 */
router.get('/scopes/available', async (_req: Request, res: Response) => {
  const scopes = [
    { name: 'script:read', description: 'Read script data' },
    { name: 'script:write', description: 'Generate scripts' },
    { name: 'audio:read', description: 'Read audio data' },
    { name: 'audio:write', description: 'Generate audio' },
    { name: 'media:read', description: 'Read media data' },
    { name: 'media:write', description: 'Fetch/generate media' },
    { name: 'video:read', description: 'Read video data' },
    { name: 'video:write', description: 'Generate videos' },
    { name: 'youtube:read', description: 'Read YouTube data' },
    { name: 'youtube:write', description: 'Upload to YouTube' },
    { name: 'pipeline:execute', description: 'Execute full pipeline' },
    { name: 'usage:read', description: 'Read usage statistics' },
    { name: '*', description: 'All permissions (use with caution)' },
  ];
  
  res.json({
    success: true,
    data: {
      scopes,
    },
  });
});

export { router as keysRouter };

