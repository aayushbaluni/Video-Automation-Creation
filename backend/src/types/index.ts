/**
 * Core types for the AI Video Automation Pipeline
 */

// ========================================
// Script Types
// ========================================

export interface ScriptScene {
  index: number;
  timestamp: string;
  startTime: number; // in seconds
  duration: number; // in seconds
  text: string;
  visualDescription: string; // Detailed AI image prompt
  visualStyle?: string; // Optional style guidance (e.g., photorealistic, cinematic)
  pexelsQuery: string; // Optimized Pexels search query (2-3 words)
  mediaType: 'video' | 'image';
  source: 'pexels' | 'stability' | 'pollinations';
}

export interface ParsedScript {
  title: string;
  topic: string;
  fullText: string;
  scenes: ScriptScene[];
  totalDuration: number;
}

// ========================================
// Media Types
// ========================================

export interface PexelsVideo {
  id: number;
  width: number;
  height: number;
  duration: number;
  url: string;
  image: string;
  videoFiles: PexelsVideoFile[];
}

export interface PexelsVideoFile {
  id: number;
  quality: string;
  fileType: string;
  width: number;
  height: number;
  fps: number;
  link: string;
}

export interface StabilityImage {
  base64: string;
  seed: number;
  finishReason: string;
}

export interface MediaAsset {
  type: 'video' | 'image';
  source: 'pexels' | 'stability' | 'pollinations';
  localPath: string;
  duration: number;
  width: number;
  height: number;
  sceneIndex: number;
}

// ========================================
// Audio Types
// ========================================

export interface WordTiming {
  word: string;
  startTime: number; // seconds
  endTime: number;   // seconds
}

export interface AudioAsset {
  localPath: string;
  duration: number;
  sampleRate: number;
  format: string;
  wordTimings?: WordTiming[]; // Exact word timings from TTS
}

// ========================================
// Video Rendering Types
// ========================================

export interface RenderInput {
  scenes: SceneRenderInput[];
  audio: AudioAsset;
  outputPath: string;
  title: string;
  captionsPath?: string; // Optional ASS/SRT subtitle file
}

export interface SceneRenderInput {
  index: number;
  mediaAsset: MediaAsset;
  text: string;
  startTime: number;
  duration: number;
  transition: 'fade' | 'cut' | 'slide';
}

export interface RenderOutput {
  videoPath: string;
  duration: number;
  fileSize: number;
  format: string;
  resolution: {
    width: number;
    height: number;
  };
}

// ========================================
// YouTube Types
// ========================================

export interface YouTubeUploadParams {
  videoPath: string;
  title: string;
  description: string;
  tags: string[];
  categoryId: string;
  privacyStatus: 'private' | 'unlisted' | 'public';
  madeForKids: boolean;
  shorts: boolean;
}

export interface YouTubeUploadResult {
  videoId: string;
  channelId: string;
  title: string;
  description: string;
  publishedAt: string;
  status: {
    uploadStatus: string;
    privacyStatus: string;
  };
  thumbnailUrl: string;
  watchUrl: string;
}

export interface YouTubeTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

// ========================================
// Pipeline Types
// ========================================

export interface PipelineInput {
  // Content
  topic: string;
  title?: string;
  description?: string;
  tags?: string[];
  
  // Voice/TTS options
  voice?: string;
  speakingRate?: number;
  pitch?: number;
  
  // Caption options
  enableCaptions?: boolean;
  captionStyle?: 'karaoke' | 'bounce' | 'emoji' | 'simple';
  captionPosition?: 'top' | 'center' | 'bottom';
  
  // Media preferences
  preferAiImages?: boolean;
  imageRacing?: boolean;
  imageCache?: boolean;
  
  // YouTube options
  uploadToYouTube?: boolean;
  privacyStatus?: 'private' | 'unlisted' | 'public';
  
  // Logging
  logToSheets?: boolean;
  
  // User context (for S3 organization)
  userId?: string;
}

export interface PipelineOutput {
  success: boolean;
  videoId?: string;
  videoPath: string;
  title: string;
  description: string;
  duration: number;
  /** S3 public URL for the video (if S3 upload enabled) */
  videoUrl?: string;
  /** S3 key for the video (if S3 upload enabled) */
  s3Key?: string;
  cost: {
    perplexity: number;
    tts: number;
    stabilityAI: number;
    total: number;
  };
  metrics: {
    scriptGenerationTime: number;
    audioGenerationTime: number;
    mediaFetchTime: number;
    renderTime: number;
    uploadTime: number;
    s3UploadTime?: number;
    totalTime: number;
  };
  errors: PipelineError[];
}

export interface PipelineError {
  phase: string;
  message: string;
  code?: string;
  recoverable: boolean;
  timestamp: Date;
}

// ========================================
// Google Sheets Types
// ========================================

export interface SheetLogEntry {
  timestamp: string;
  videoId: string;
  title: string;
  topic: string;
  duration: number;
  status: string;
  watchUrl: string;
  cost: number;
  scenes: number;
  aiImages: number;
  stockVideos: number;
  processingTime: number;
  errors: string;
}

// ========================================
// API Response Types
// ========================================

export interface PerplexityResponse {
  id: string;
  model: string;
  choices: {
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface APIError {
  status: number;
  message: string;
  code?: string;
  retryable: boolean;
}

// ========================================
// Result Types (for error handling)
// ========================================

export type Result<T, E = Error> = { success: true; data: T } | { success: false; error: E };

export function ok<T>(data: T): Result<T, never> {
  return { success: true, data };
}

export function err<E>(error: E): Result<never, E> {
  return { success: false, error };
}

