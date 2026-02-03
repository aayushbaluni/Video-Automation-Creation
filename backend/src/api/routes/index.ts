/**
 * API Route Aggregator
 */

import { Router } from 'express';
import healthRoutes from './health.js';
import pipelineRoutes from './pipeline.js';
import scriptRoutes from './script.js';
import audioRoutes from './audio.js';
import mediaRoutes from './media.js';
import youtubeRoutes from './youtube.js';
import assetRoutes from './assets.js';
import imageRaceRoutes from './imageRace.js';
import cleanupRoutes from './cleanup.js';
import { authRouter } from './auth.js';
import { usersRouter } from './users.js';
import { keysRouter } from './keys.js';
import { usageRouter } from './usage.js';
import mcpRoutes from './mcp.js';

const router = Router();

// Public routes (no auth required)
router.use('/health', healthRoutes);

// Auth routes
router.use('/auth', authRouter);

// User management routes (session auth)
router.use('/users', usersRouter);

// API key management routes (session auth)
router.use('/keys', keysRouter);

// Usage/analytics routes (session or API key auth)
router.use('/usage', usageRouter);

// MCP (Model Context Protocol) routes
router.use('/mcp', mcpRoutes);

// Cleanup routes (session auth - admin)
router.use('/cleanup', cleanupRoutes);

// Pipeline routes (API key or session auth)
router.use('/pipeline', pipelineRoutes);
router.use('/script', scriptRoutes);
router.use('/audio', audioRoutes);
router.use('/media', mediaRoutes);
router.use('/youtube', youtubeRoutes);
router.use('/assets', assetRoutes);
router.use('/image', imageRaceRoutes);

export default router;

