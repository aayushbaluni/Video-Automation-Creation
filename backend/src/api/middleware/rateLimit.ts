/**
 * Rate Limiting Middleware
 */

import rateLimit from 'express-rate-limit';
import { config } from '../../config/index.js';
import { Request, Response } from 'express';

/**
 * Global rate limiter
 */
export const globalRateLimiter = rateLimit({
  windowMs: config.api.rateLimit.windowMs,
  max: config.api.rateLimit.requests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: `Too many requests. Limit: ${config.api.rateLimit.requests} requests per ${config.api.rateLimit.windowMs / 1000} seconds.`,
    },
  },
  keyGenerator: (req: Request): string => {
    // Use API key id or user id if available, otherwise use IP
    return req.apiKey?.id || req.userId || req.ip || 'unknown';
  },
});

/**
 * Login rate limiter - strict protection against brute force attacks
 * 5 attempts per 15 minutes per IP
 */
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful logins
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_LOGIN_ATTEMPTS',
      message: 'Too many login attempts. Please try again in 15 minutes.',
    },
  },
  keyGenerator: (req: Request): string => {
    // Use IP + email for more granular limiting
    const email = req.body?.email?.toLowerCase() || '';
    return `login:${req.ip}:${email}`;
  },
});

/**
 * Registration rate limiter - prevent account spam
 * 3 registrations per hour per IP
 */
export const registrationRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 registrations
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_REGISTRATIONS',
      message: 'Too many registration attempts. Please try again later.',
    },
  },
  keyGenerator: (req: Request): string => {
    return `register:${req.ip}`;
  },
});

/**
 * Password reset rate limiter - prevent abuse
 * 3 reset requests per hour per email
 */
export const passwordResetRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_RESET_REQUESTS',
      message: 'Too many password reset requests. Please try again later.',
    },
  },
  keyGenerator: (req: Request): string => {
    const email = req.body?.email?.toLowerCase() || '';
    return `reset:${req.ip}:${email}`;
  },
});

/**
 * Strict rate limiter for expensive operations (pipeline, render)
 */
export const strictRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // 5 requests per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many expensive operations. Limit: 5 per minute.',
    },
  },
  keyGenerator: (req: Request): string => {
    return req.apiKey?.id || req.userId || req.ip || 'unknown';
  },
});

/**
 * Very strict rate limiter for upload operations
 */
export const uploadRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 uploads per hour
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many upload operations. Limit: 10 per hour.',
    },
  },
  keyGenerator: (req: Request): string => {
    return req.apiKey?.id || req.userId || req.ip || 'unknown';
  },
});

