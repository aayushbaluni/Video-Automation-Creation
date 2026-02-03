// ============ Common ============
export interface ApiResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
  details?: Record<string, unknown>;
  requestId?: string;
}

// ============ Auth ============
export interface User {
  id: string;
  email: string;
  name: string | null;
  role: 'user' | 'admin' | 'superadmin';
  email_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

export interface RegisterResponse {
  user: User;
  tokens: AuthTokens;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// ============ API Keys ============
export interface ApiKey {
  id: string;
  name: string;
  key_preview: string;
  scopes: string[];
  rate_limit: number;
  is_active: boolean;
  last_used_at: string | null;
  created_at: string;
}

export interface ApiKeyWithSecret {
  key: ApiKey;
  secretKey: string;
  warning?: string;
}

export interface CreateApiKeyRequest {
  name: string;
  scopes?: string[];
  rate_limit?: number;
}

export interface UpdateApiKeyRequest {
  name?: string;
  scopes?: string[];
  rate_limit?: number;
  is_active?: boolean;
}

// ============ Video Generation ============
export type CaptionStyle = 'karaoke' | 'bounce' | 'emoji' | 'simple';
export type CaptionPosition = 'top' | 'center' | 'bottom';
export type PrivacyStatus = 'private' | 'unlisted' | 'public';

export interface GenerateVideoRequest {
  // Content (required)
  topic: string;
  
  // Content (optional)
  title?: string;
  description?: string;
  tags?: string[];
  
  // Voice/TTS options
  voice?: string;
  speakingRate?: number;
  pitch?: number;
  
  // Captions (enabled by default)
  enableCaptions?: boolean;
  captionStyle?: CaptionStyle;
  captionPosition?: CaptionPosition;
  
  // Media
  preferAiImages?: boolean;
  imageRacing?: boolean;
  imageCache?: boolean;
  
  // YouTube
  uploadToYouTube?: boolean;
  privacyStatus?: PrivacyStatus;
  
  // Logging
  logToSheets?: boolean;
  
  // Webhooks
  webhookUrl?: string;
  webhookSecret?: string;
}

export interface GenerateVideoResponse {
  jobId: string;
  status: string;
  message: string;
  estimatedTime: number;
  statusUrl: string;
}

export interface JobProgress {
  percent: number;
  step: number;
  totalSteps: number;
  currentStep: string;
  message: string;
}

export interface JobPolling {
  recommended: number;
  min: number;
  max: number;
}

export interface JobCost {
  perplexity: number;
  tts: number;
  stabilityAI: number;
  total: number;
}

export interface JobResult {
  videoPath: string;
  videoUrl: string;
  title: string;
  description: string;
  duration: number;
  youtubeId?: string;
  youtubeUrl?: string;
  cost: JobCost;
  metrics?: JobMetrics;
  // S3 fields (when S3 upload is enabled)
  s3Key?: string;
  publicUrl?: string;
}

export interface JobError {
  code: string;
  message: string;
}

export interface JobStatus {
  jobId: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  progress?: JobProgress;
  result?: JobResult;
  error?: JobError;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  failedAt?: string;
  estimatedTimeRemaining?: number;
  statusUrl?: string;
  polling?: JobPolling;
}

// ============ Pipeline Result ============
export interface VideoResultData {
  title: string;
  description: string;
  duration: number;
  localPath: string;
  downloadUrl: string;
  expiresAt: string;
  // S3 fields (when S3 upload is enabled)
  publicUrl?: string;
  s3Key?: string;
}

export interface YouTubeResultData {
  videoId: string;
  watchUrl: string;
  embedUrl: string;
}

export interface S3StorageInfo {
  provider: 's3';
  url: string;
  key: string;
}

export interface JobMetrics {
  scriptGenerationTime: number;
  audioGenerationTime: number;
  mediaFetchTime: number;
  renderTime: number;
  s3UploadTime?: number;
  uploadTime?: number;
  totalTime: number;
}

// Error that occurred during a phase but didn't fail the entire job
export interface PipelineError {
  phase: string;
  message: string;
  recoverable: boolean;
}

export interface PipelineResult {
  jobId: string;
  status: 'completed' | 'failed';
  video: VideoResultData;
  youtube?: YouTubeResultData;
  storage?: S3StorageInfo;
  cost: JobCost;
  metrics: JobMetrics;
  createdAt: string;
  completedAt: string;
  errors?: PipelineError[]; // Partial errors that didn't fail the job
}

// ============ Script ============
export interface ScriptScene {
  text: string;
  visual: string;
  duration: number;
}

export interface Script {
  title: string;
  description: string;
  fullText: string;
  scenes: ScriptScene[];
  totalDuration: number;
  wordCount: number;
}

export interface GenerateScriptResponse {
  script: Script;
  cost: number;
}

// ============ Audio ============
export interface GenerateAudioRequest {
  text: string;
  voice?: string;
  speakingRate?: number;
  pitch?: number;
}

export interface GenerateAudioResponse {
  audioUrl: string;
  assetId: string;
  duration: number;
  format: string;
  sampleRate: number;
  expiresAt: string;
}

// ============ Media ============
export interface GenerateImageRequest {
  prompt: string;
  width?: number;
  height?: number;
}

export interface GenerateImageResponse {
  imageUrl: string;
  assetId: string;
  width: number;
  height: number;
  prompt: string;
  expiresAt: string;
}

export interface PexelsVideo {
  id: number;
  url: string;
  width: number;
  height: number;
  duration: number;
  thumbnail: string;
}

export interface FetchPexelsRequest {
  query: string;
  orientation?: 'portrait' | 'landscape' | 'square';
  size?: 'small' | 'medium' | 'large';
}

export interface FetchPexelsResponse {
  videos: PexelsVideo[];
  totalResults: number;
  page: number;
}

// ============ Usage ============
export interface RequestsByDay {
  date: string;
  count: number;
}

export interface UsageData {
  total_requests: number;
  total_cost: number;
  avg_response_time: number;
  requests_by_endpoint: Record<string, number>;
  requests_by_day: RequestsByDay[];
}

export interface VideoUsageStats {
  total: number;
  completed: number;
  failed: number;
  pending: number;
  total_duration: number;
  total_cost: number;
}

export interface RecentJob {
  id: string;
  jobId: string;
  topic: string;
  title: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  videoPath: string | null;
  videoUrl: string | null;  // S3 URL (permanent)
  s3Key: string | null;     // S3 object key
  youtubeId: string | null;
  youtubeUrl: string | null;
  duration: number | null;
  cost: number | null;
  createdAt: string;
  completedAt: string | null;
}

export interface RecentJobs {
  jobs: RecentJob[];
  total: number;
}

export interface UsageStats {
  period: 'day' | 'week' | 'month' | 'all';
  usage: UsageData;
  videos: VideoUsageStats;
  recentJobs: RecentJobs;
}

// ============ Profile ============
export interface VideoStats {
  total: number;
  completed: number;
  failed: number;
  pending: number;
  total_duration: number;
  total_cost: number;
}

export interface ProfileUsageStats {
  total_requests: number;
  avg_response_time: number;
  endpoints: Record<string, number>;
}

export interface ProfileStats {
  videos: VideoStats;
  usage: ProfileUsageStats;
}

export interface ProfileResponse {
  user: User;
  stats: ProfileStats;
}

export interface UpdateProfileRequest {
  name?: string;
  email?: string;
}

// ============ Asset ============
export interface Asset {
  id: string;
  type: string;
  filename: string;
  size: number;
  mimeType: string;
  createdAt: string;
  expiresAt: string;
}

