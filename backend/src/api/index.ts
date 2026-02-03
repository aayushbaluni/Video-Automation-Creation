#!/usr/bin/env node

/**
 * AI Video Automation API Server
 * 
 * RESTful API for the video automation pipeline
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';
import { ensureDirectories } from '../utils/helpers.js';
import { testConnection, closePool } from '../db/index.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { globalRateLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { cleanupService } from '../services/cleanup.js';
import routes from './routes/index.js';

// Create Express app
const app = express();

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// Compression middleware - compress all responses
app.use(compression({
  filter: (req, res) => {
    // Don't compress responses with this request header
    if (req.headers['x-no-compression']) {
      return false;
    }
    // Fallback to standard filter function
    return compression.filter(req, res);
  },
  level: 6, // Balanced compression level (1-9)
}));

// CORS
app.use(cors({
  origin: config.api.corsOrigins.includes('*') ? '*' : config.api.corsOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'X-Request-Id'],
  exposedHeaders: ['X-Request-Id'],
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parsing (for refresh tokens)
app.use(cookieParser());

// Request ID middleware
app.use(requestIdMiddleware);

// Logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.debug('HTTP Request', {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
    });
  });
  
  next();
});

// Global rate limiting
app.use('/api', globalRateLimiter);

// Redirect old /api/auth/* paths to /api/v1/auth/*
app.use('/api/auth', (req, res) => {
  const newUrl = `/api/v1/auth${req.url}`;
  res.redirect(301, newUrl);
});

// API routes
app.use('/api/v1', routes);

// Root endpoint
app.get('/', (_req, res) => {
  res.json({
    name: 'AI Video Automation API',
    version: '2.0.0',
    docs: '/api/v1/health',
    endpoints: {
      // Authentication
      auth: {
        register: 'POST /api/v1/auth/register',
        login: 'POST /api/v1/auth/login',
        refresh: 'POST /api/v1/auth/refresh',
        logout: 'POST /api/v1/auth/logout',
        me: 'GET /api/v1/auth/me',
      },
      // User management
      users: {
        profile: 'GET /api/v1/users/profile',
        update: 'PATCH /api/v1/users/profile',
      },
      // API keys
      keys: {
        list: 'GET /api/v1/keys',
        create: 'POST /api/v1/keys',
        revoke: 'DELETE /api/v1/keys/:id',
        rotate: 'POST /api/v1/keys/:id/rotate',
      },
      // Usage & Analytics
      usage: {
        stats: 'GET /api/v1/usage/stats',
        logs: 'GET /api/v1/usage/logs',
        videos: 'GET /api/v1/usage/videos',
      },
      // Video Pipeline
      pipeline: '/api/v1/pipeline',
      script: '/api/v1/script',
      audio: '/api/v1/audio',
      media: '/api/v1/media',
      youtube: '/api/v1/youtube',
      assets: '/api/v1/assets',
      health: '/api/v1/health',
    },
  });
});

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Start the API server
 */
async function start(): Promise<void> {
  try {
    // Ensure directories exist
    await ensureDirectories();

    // Test database connection
    const dbConnected = await testConnection();
    if (!dbConnected) {
      logger.warn('Database not connected. Some features may be unavailable.');
      console.log('\n⚠️  Database not connected. Run migrations first:');
      console.log('   npm run db:migrate\n');
    }

    const { port, host } = config.api;

    // Start periodic cleanup jobs
    cleanupService.startPeriodicCleanup();
    logger.info('Periodic cleanup jobs initialized');

    app.listen(port, host, () => {
      logger.info(`API Server started`, {
        host,
        port,
        url: `http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`,
        environment: process.env.NODE_ENV || 'development',
      });

      console.log(`
🚀 AI Video Automation API Server

   URL:     http://${host === '0.0.0.0' ? 'localhost' : host}:${port}
   Health:  http://${host === '0.0.0.0' ? 'localhost' : host}:${port}/api/v1/health
   Docs:    http://${host === '0.0.0.0' ? 'localhost' : host}:${port}/

   Authentication:
   POST /api/v1/auth/register     Register new user
   POST /api/v1/auth/login        Login & get tokens
   POST /api/v1/auth/refresh      Refresh access token
   GET  /api/v1/auth/me           Get current user

   API Keys:
   GET  /api/v1/keys              List your API keys
   POST /api/v1/keys              Create new API key
   DELETE /api/v1/keys/:id        Revoke an API key

   Pipeline (requires API key or Bearer token):
   POST /api/v1/pipeline/generate   Generate a full video
   POST /api/v1/script/generate     Generate a script
   POST /api/v1/audio/generate      Generate TTS audio
   POST /api/v1/media/image         Generate AI image
   POST /api/v1/youtube/upload      Upload to YouTube

   Headers:
   - Authorization: Bearer <jwt-access-token>
   - X-API-Key: <va_live_xxx or va_test_xxx>
`);
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error('Failed to start API server', { error: errorMessage });
    process.exit(1);
  }
}

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', { error: error.message, stack: error.stack });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection', { reason });
  process.exit(1);
});

// Handle shutdown
async function shutdown(): Promise<void> {
  logger.info('Shutting down gracefully...');
  await closePool();
  process.exit(0);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Start server
start();

export { app };

