/**
 * API Types for Video Automation API
 */

import { z } from 'zod';

// ============================================
// API Key Types
// ============================================

export type ApiScope = 
  | 'admin'
  | 'pipeline'
  | 'script'
  | 'audio'
  | 'media'
  | 'render'
  | 'upload';

export const API_SCOPES: ApiScope[] = [
  'admin',
  'pipeline',
  'script',
  'audio',
  'media',
  'render',
  'upload',
];

export interface ApiKeyInfo {
  key: string;
  scopes: Set<ApiScope>;
  createdAt?: Date;
  lastUsedAt?: Date;
}

// ============================================
// Request Schemas
// ============================================

export const PipelineRequestSchema = z.object({
  // Content
  topic: z.string().min(1),
  title: z.string().max(100).optional(),
  description: z.string().max(5000).optional(),
  tags: z.array(z.string().max(30)).max(50).optional(),
  
  // Voice/TTS options
  voice: z.string().optional(), // e.g., "en-US-Neural2-J"
  speakingRate: z.number().min(0.5).max(2.0).optional(), // Default: 0.95
  pitch: z.number().min(-20).max(20).optional(), // Default: -1
  
  // Captions
  enableCaptions: z.boolean().default(true), // Changed to true by default
  captionStyle: z.enum(['karaoke', 'bounce', 'emoji', 'simple']).default('karaoke'),
  captionPosition: z.enum(['top', 'center', 'bottom']).default('center'),
  
  // Media preferences
  preferAiImages: z.boolean().default(false), // Prefer AI-generated over stock
  imageRacing: z.boolean().optional(),
  imageCache: z.boolean().optional(),
  
  // YouTube
  uploadToYouTube: z.boolean().default(false), // Changed to false by default
  privacyStatus: z.enum(['private', 'unlisted', 'public']).default('private'),
  
  // Logging
  logToSheets: z.boolean().default(false), // Changed to false by default
  
  // Webhooks
  webhookUrl: z.string().url().optional(),
  webhookSecret: z.string().optional(),
});

export const ScriptRequestSchema = z.object({
  topic: z.string().min(1),
});

export const AudioRequestSchema = z.object({
  text: z.string().min(1).max(10000),
  voice: z.string().optional(),
  speakingRate: z.number().min(0.5).max(2.0).optional(),
  pitch: z.number().min(-20).max(20).optional(),
});

export const ImageRequestSchema = z.object({
  prompt: z.string().min(1).max(2000),
  width: z.number().min(256).max(2048).default(1080),
  height: z.number().min(256).max(2048).default(1920),
  model: z.enum(['flux', 'turbo', 'flux-realism', 'flux-3d']).default('flux'),
});

export const VideoSearchRequestSchema = z.object({
  query: z.string().min(1).max(200),
  duration: z.number().min(1).max(60).default(10),
  orientation: z.enum(['portrait', 'landscape', 'square']).default('portrait'),
});

export const RenderRequestSchema = z.object({
  assets: z.array(z.object({
    id: z.string(),
    type: z.enum(['image', 'video']),
    duration: z.number().min(0.5).max(60),
  })),
  audioId: z.string(),
  title: z.string().max(100),
  enableCaptions: z.boolean().default(false),
  captionStyle: z.enum(['karaoke', 'bounce', 'emoji', 'simple']).default('karaoke'),
});

export const YouTubeUploadRequestSchema = z.object({
  videoId: z.string(), // Asset ID of rendered video
  title: z.string().min(1).max(100),
  description: z.string().max(5000).optional(),
  tags: z.array(z.string().max(30)).max(50).optional(),
  privacyStatus: z.enum(['private', 'unlisted', 'public']).default('private'),
  categoryId: z.string().default('28'),
  madeForKids: z.boolean().default(false),
});

// Infer types from schemas
export type PipelineRequest = z.infer<typeof PipelineRequestSchema>;
export type ScriptRequest = z.infer<typeof ScriptRequestSchema>;
export type AudioRequest = z.infer<typeof AudioRequestSchema>;
export type ImageRequest = z.infer<typeof ImageRequestSchema>;
export type VideoSearchRequest = z.infer<typeof VideoSearchRequestSchema>;
export type RenderRequest = z.infer<typeof RenderRequestSchema>;
export type YouTubeUploadRequest = z.infer<typeof YouTubeUploadRequestSchema>;

// ============================================
// Response Types
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiError;
  message?: string;
  metadata?: ResponseMetadata;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface ResponseMetadata {
  requestId: string;
  processingTimeMs: number;
  timestamp: string;
}

// ============================================
// Job Types
// ============================================

export type JobStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface JobProgress {
  percent: number;
  step: number;
  totalSteps: number;
  currentStep: string;
  message: string;
}

export interface Job<T = unknown> {
  id: string;
  userId?: string; // Owner of the job
  status: JobStatus;
  type: string;
  input: Record<string, unknown>;
  result?: T;
  error?: ApiError;
  progress?: JobProgress;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  webhookUrl?: string;
  webhookSecret?: string;
}

export interface JobStatusResponse {
  jobId: string;
  status: JobStatus;
  progress?: JobProgress;
  result?: unknown;
  error?: ApiError;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  estimatedTimeRemaining?: number;
  statusUrl: string;
  polling: {
    recommended: number;
    min: number;
    max: number;
  };
}

// ============================================
// Asset Types
// ============================================

export type AssetType = 'script' | 'audio' | 'image' | 'video' | 'rendered';

export interface StoredAsset {
  id: string;
  type: AssetType;
  path: string;
  metadata: Record<string, unknown>;
  createdAt: Date;
  expiresAt: Date;
}

// ============================================
// Extended API Key Info (Database-backed)
// ============================================

export interface AuthenticatedApiKey {
  id: string;
  userId: string;
  scopes: string[];
  rateLimit: number;
}

// ============================================
// Express Extensions
// ============================================

declare global {
  namespace Express {
    interface Request {
      // Legacy API key (string) - deprecated
      apiKeyString?: string;
      apiScopes?: Set<ApiScope>;
      requestId?: string;
      
      // New auth system
      apiKey?: AuthenticatedApiKey;
      user?: {
        id: string;
        email: string;
        name: string | null;
        role: string;
        email_verified: boolean;
        created_at: Date;
        updated_at: Date;
        last_login_at: Date | null;
        is_active: boolean;
      };
      userId?: string;
      userRole?: string;
    }
  }
}

