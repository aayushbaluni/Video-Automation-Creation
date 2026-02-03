/**
 * User Management Routes
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { sessionAuth, requireRole } from '../middleware/sessionAuth.js';
import {
  findUserById,
  updateUser,
  toPublicUser,
  listUsers,
  deleteUser,
} from '../../repositories/userRepository.js';
import { getUserVideoStats } from '../../repositories/videoRepository.js';
import { getUserUsageStats } from '../../repositories/usageRepository.js';
import { logger } from '../../utils/logger.js';

const router = Router();

// All routes require authentication
router.use(sessionAuth());

// Validation schemas
const updateProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  email: z.string().email().optional(),
});

/**
 * GET /users/profile - Get current user's profile
 */
router.get('/profile', async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await findUserById(req.userId!);
    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }
    
    // Get usage stats
    const [videoStats, usageStats] = await Promise.all([
      getUserVideoStats(req.userId!),
      getUserUsageStats(req.userId!),
    ]);
    
    res.json({
      success: true,
      data: {
        user: toPublicUser(user),
        stats: {
          videos: videoStats,
          usage: usageStats,
        },
      },
    });
  } catch (error: any) {
    logger.error('Failed to get profile', { error, userId: req.userId });
    res.status(500).json({
      success: false,
      error: 'Failed to get profile',
    });
  }
});

/**
 * PATCH /users/profile - Update current user's profile
 */
router.patch('/profile', async (req: Request, res: Response): Promise<void> => {
  try {
    const data = updateProfileSchema.parse(req.body);
    
    const updated = await updateUser(req.userId!, data);
    if (!updated) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }
    
    res.json({
      success: true,
      data: {
        user: toPublicUser(updated),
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
    
    logger.error('Failed to update profile', { error, userId: req.userId });
    res.status(500).json({
      success: false,
      error: 'Failed to update profile',
    });
  }
});

/**
 * DELETE /users/account - Delete current user's account
 */
router.delete('/account', async (req: Request, res: Response): Promise<void> => {
  try {
    // Require password confirmation
    const { password } = req.body;
    if (!password) {
      res.status(400).json({
        success: false,
        error: 'Password confirmation required',
      });
      return;
    }
    
    // Verify password
    const { comparePassword } = await import('../../utils/crypto.js');
    const user = await findUserById(req.userId!);
    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }
    
    const valid = await comparePassword(password, user.password_hash);
    if (!valid) {
      res.status(401).json({
        success: false,
        error: 'Invalid password',
      });
      return;
    }
    
    // Soft delete - deactivate account
    await updateUser(req.userId!, { is_active: false });
    
    logger.info('Account deactivated', { userId: req.userId });
    
    res.json({
      success: true,
      message: 'Account deleted successfully',
    });
  } catch (error: any) {
    logger.error('Failed to delete account', { error, userId: req.userId });
    res.status(500).json({
      success: false,
      error: 'Failed to delete account',
    });
  }
});

// ============ Admin Routes ============

/**
 * GET /users - List all users (admin only)
 */
router.get('/', requireRole('admin', 'superadmin'), async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = Math.min(parseInt(req.query.pageSize as string) || 50, 100);
    const role = req.query.role as string;
    const isActive = req.query.isActive === 'true' ? true : req.query.isActive === 'false' ? false : undefined;
    
    const { users, total } = await listUsers({
      offset: (page - 1) * pageSize,
      limit: pageSize,
      role,
      isActive,
    });
    
    res.json({
      success: true,
      data: {
        users: users.map(toPublicUser),
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      },
    });
  } catch (error: any) {
    logger.error('Failed to list users', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to list users',
    });
  }
});

/**
 * GET /users/:userId - Get user by ID (admin only)
 */
router.get('/:userId', requireRole('admin', 'superadmin'), async (req: Request, res: Response): Promise<void> => {
  const targetUserId = req.params.userId as string;
  try {
    const user = await findUserById(targetUserId);
    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }
    
    const [videoStats, usageStats] = await Promise.all([
      getUserVideoStats(targetUserId),
      getUserUsageStats(targetUserId),
    ]);
    
    res.json({
      success: true,
      data: {
        user: toPublicUser(user),
        stats: {
          videos: videoStats,
          usage: usageStats,
        },
      },
    });
  } catch (error: any) {
    logger.error('Failed to get user', { error, userId: targetUserId });
    res.status(500).json({
      success: false,
      error: 'Failed to get user',
    });
  }
});

/**
 * PATCH /users/:userId - Update user (admin only)
 */
router.patch('/:userId', requireRole('admin', 'superadmin'), async (req: Request, res: Response): Promise<void> => {
  const targetUserId = req.params.userId as string;
  try {
    const targetUser = await findUserById(targetUserId);
    if (!targetUser) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }
    
    // Prevent modifying superadmin unless you are superadmin
    if (targetUser.role === 'superadmin' && req.userRole !== 'superadmin') {
      res.status(403).json({
        success: false,
        error: 'Cannot modify superadmin users',
      });
      return;
    }
    
    const updateSchema = z.object({
      name: z.string().min(1).max(100).optional(),
      role: z.enum(['user', 'admin', 'superadmin']).optional(),
      is_active: z.boolean().optional(),
      email_verified: z.boolean().optional(),
    });
    
    const data = updateSchema.parse(req.body);
    
    // Only superadmin can set superadmin role
    if (data.role === 'superadmin' && req.userRole !== 'superadmin') {
      res.status(403).json({
        success: false,
        error: 'Only superadmin can assign superadmin role',
      });
      return;
    }
    
    const updated = await updateUser(targetUserId, data);
    
    logger.info('User updated by admin', { 
      adminId: req.userId, 
      targetUserId,
      changes: Object.keys(data),
    });
    
    res.json({
      success: true,
      data: {
        user: toPublicUser(updated!),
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
    
    logger.error('Failed to update user', { error, userId: targetUserId });
    res.status(500).json({
      success: false,
      error: 'Failed to update user',
    });
  }
});

/**
 * DELETE /users/:userId - Delete user (superadmin only)
 */
router.delete('/:userId', requireRole('superadmin'), async (req: Request, res: Response): Promise<void> => {
  const targetUserId = req.params.userId as string;
  try {
    // Prevent self-deletion
    if (targetUserId === req.userId) {
      res.status(400).json({
        success: false,
        error: 'Cannot delete your own account via admin API',
      });
      return;
    }
    
    const deleted = await deleteUser(targetUserId);
    if (!deleted) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }
    
    logger.info('User deleted by admin', { 
      adminId: req.userId, 
      deletedUserId: targetUserId,
    });
    
    res.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error: any) {
    logger.error('Failed to delete user', { error, userId: targetUserId });
    res.status(500).json({
      success: false,
      error: 'Failed to delete user',
    });
  }
});

export { router as usersRouter };

