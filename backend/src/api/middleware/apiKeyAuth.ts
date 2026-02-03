/**
 * API Key Authentication Middleware
 * For API requests using va_live_* or va_test_* keys
 */

import { Request, Response, NextFunction } from 'express';
import { validateKey, hasScope } from '../../services/keyService.js';
import { findUserById } from '../../repositories/userRepository.js';
import { trackUsage } from '../../services/usageService.js';
import { logger } from '../../utils/logger.js';

// Types are defined in ../types/index.ts

/**
 * Authenticate requests using API key
 */
export function apiKeyAuth(options: { required?: boolean } = { required: true }) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    
    try {
      // Get API key from header
      const apiKey = req.headers['x-api-key'] as string;
      
      if (!apiKey) {
        if (options.required) {
          return res.status(401).json({
            success: false,
            error: 'API key required',
            code: 'API_KEY_REQUIRED',
          });
        }
        return next();
      }
      
      // Validate key
      const keyInfo = await validateKey(apiKey);
      
      if (!keyInfo) {
        return res.status(401).json({
          success: false,
          error: 'Invalid or expired API key',
          code: 'API_KEY_INVALID',
        });
      }
      
      // Verify user is still active
      const user = await findUserById(keyInfo.userId);
      if (!user || !user.is_active) {
        return res.status(401).json({
          success: false,
          error: 'User account disabled',
          code: 'USER_DISABLED',
        });
      }
      
      // Attach key info to request
      req.apiKey = {
        id: keyInfo.keyId,
        userId: keyInfo.userId,
        scopes: keyInfo.scopes,
        rateLimit: keyInfo.rateLimit,
      };
      req.userId = keyInfo.userId;
      
      // Track usage on response finish
      res.on('finish', () => {
        trackUsage({
          userId: keyInfo.userId,
          apiKeyId: keyInfo.keyId,
          endpoint: req.path,
          method: req.method,
          statusCode: res.statusCode,
          responseTimeMs: Date.now() - startTime,
        }).catch(() => {});
      });
      
      next();
    } catch (error) {
      logger.error('API key auth error', { error });
      
      if (options.required) {
        return res.status(500).json({
          success: false,
          error: 'Authentication error',
          code: 'AUTH_ERROR',
        });
      }
      
      next();
    }
  };
}

/**
 * Require specific scope(s)
 * - For API key auth: checks if the key has required scopes
 * - For session auth: allows if user is authenticated (session users have full access)
 */
export function requireScope(...scopes: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    // If user is authenticated via session (Bearer token), allow access
    // Session-authenticated users have full access to their own resources
    if (req.userId && !req.apiKey) {
      next();
      return;
    }
    
    // If using API key, check scopes
    if (!req.apiKey) {
      res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED',
      });
      return;
    }
    
    for (const scope of scopes) {
      if (!hasScope(req.apiKey.scopes, scope)) {
        res.status(403).json({
          success: false,
          error: `Missing required scope: ${scope}`,
          code: 'SCOPE_REQUIRED',
          required_scope: scope,
        });
        return;
      }
    }
    
    next();
  };
}

/**
 * Allow either session auth or API key auth
 */
export function hybridAuth(options: {
  sessionRequired?: boolean;
  apiKeyRequired?: boolean;
} = {}) {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Check for API key first
    const apiKey = req.headers['x-api-key'] as string;
    
    if (apiKey) {
      // Use API key auth
      return apiKeyAuth({ required: true })(req, res, next);
    }
    
    // Fall back to session auth
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      // Import dynamically to avoid circular dependency
      const { sessionAuth } = await import('./sessionAuth.js');
      return sessionAuth({ required: true })(req, res, next);
    }
    
    // Neither provided
    if (options.sessionRequired || options.apiKeyRequired) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required (API key or Bearer token)',
        code: 'AUTH_REQUIRED',
      });
    }
    
    next();
  };
}

