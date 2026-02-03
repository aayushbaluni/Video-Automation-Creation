/**
 * Session/JWT Authentication Middleware
 * For authenticated user requests (not API key requests)
 */

import { Request, Response, NextFunction } from 'express';
import { validateAccessToken } from '../../services/authService.js';
import { findUserById, toPublicUser } from '../../repositories/userRepository.js';
import { logger } from '../../utils/logger.js';

// Types are defined in ../types/index.ts

/**
 * Authenticate requests using JWT access token
 */
export function sessionAuth(options: { required?: boolean } = { required: true }) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Get token from header
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        if (options.required) {
          return res.status(401).json({
            success: false,
            error: 'Authentication required',
            code: 'AUTH_REQUIRED',
          });
        }
        return next();
      }
      
      const token = authHeader.slice(7);
      
      // Validate token
      const payload = validateAccessToken(token);
      
      // Get user from database
      const user = await findUserById(payload.userId);
      
      if (!user || !user.is_active) {
        return res.status(401).json({
          success: false,
          error: 'User not found or disabled',
          code: 'USER_INVALID',
        });
      }
      
      // Attach user to request
      req.user = toPublicUser(user);
      req.userId = user.id;
      req.userRole = user.role;
      
      next();
    } catch (error) {
      logger.warn('Session auth failed', { error });
      
      if (options.required) {
        return res.status(401).json({
          success: false,
          error: 'Invalid or expired token',
          code: 'TOKEN_INVALID',
        });
      }
      
      next();
    }
  };
}

/**
 * Require specific role(s)
 */
export function requireRole(...roles: ('user' | 'admin' | 'superadmin')[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.userRole) {
      res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED',
      });
      return;
    }
    
    // Role hierarchy: superadmin > admin > user
    const roleHierarchy: Record<string, number> = {
      user: 1,
      admin: 2,
      superadmin: 3,
    };
    
    const userLevel = roleHierarchy[req.userRole] || 0;
    const requiredLevel = Math.min(...roles.map(r => roleHierarchy[r] || 0));
    
    if (userLevel < requiredLevel) {
      res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
        code: 'FORBIDDEN',
      });
      return;
    }
    
    next();
  };
}

/**
 * Require email verification
 */
export function requireVerifiedEmail(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: 'Authentication required',
      code: 'AUTH_REQUIRED',
    });
    return;
  }
  
  if (!req.user.email_verified) {
    res.status(403).json({
      success: false,
      error: 'Email verification required',
      code: 'EMAIL_NOT_VERIFIED',
    });
    return;
  }
  
  next();
}

