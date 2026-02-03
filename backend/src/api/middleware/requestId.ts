/**
 * Request ID Middleware
 */

import { Request, Response, NextFunction } from 'express';
import { nanoid } from 'nanoid';

/**
 * Generate and attach request ID to each request
 */
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  const requestId = req.headers['x-request-id'] as string || `req_${nanoid(12)}`;
  
  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  
  next();
}

