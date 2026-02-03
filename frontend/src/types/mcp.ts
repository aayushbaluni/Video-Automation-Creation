/**
 * MCP (Model Context Protocol) Type Definitions
 */

export interface McpTool {
  name: string;
  description: string;
  requiredScopes: string[];
  inputSchema: {
    type: string;
    properties: Record<string, unknown>;
    required: string[];
  };
}

export interface McpToolsResponse {
  tools: McpTool[];
  count: number;
}

export interface McpStatusResponse {
  mcpServerAvailable: boolean;
  services: {
    ffmpeg: boolean;
    perplexity: boolean;
    tts: boolean;
    pexels: boolean;
    pollinations: boolean;
    youtube: boolean;
  };
  allHealthy: boolean;
  timestamp: string;
}

export interface McpTestToolRequest {
  toolName: string;
  arguments: Record<string, unknown>;
}

export interface McpTestToolResponse {
  tool: string;
  result: unknown;
  metadata: {
    executionTime: number;
    timestamp: string;
  };
}

// Tool-specific request types
export interface GenerateVideoRequest {
  topic: string;
  title?: string;
  privacyStatus?: 'private' | 'unlisted' | 'public';
  uploadToYouTube?: boolean;
  enableCaptions?: boolean;
}

export interface GenerateScriptRequest {
  topic: string;
}

export interface GenerateAudioRequest {
  text: string;
  voice?: string;
}

export interface GenerateAiImageRequest {
  prompt: string;
  width?: number;
  height?: number;
  model?: 'flux' | 'turbo' | 'flux-realism' | 'flux-3d';
}

export interface FetchStockVideoRequest {
  query: string;
  duration?: number;
}

export interface SearchStockVideosRequest {
  query: string;
  perPage?: number;
}

// Tool-specific response types
export interface GenerateVideoResult {
  success: boolean;
  videoId?: string;
  videoPath?: string;
  title?: string;
  duration?: number;
  cost?: Record<string, unknown>;
  watchUrl?: string;
  errors?: string[];
}

export interface GenerateScriptResult {
  success: boolean;
  script?: {
    title: string;
    topic: string;
    scenes: Array<{
      sceneNumber: number;
      narration: string;
      visualDescription: string;
      duration: number;
    }>;
    totalDuration: number;
  };
  error?: string;
}

export interface GenerateAudioResult {
  success: boolean;
  audio?: {
    path: string;
    duration: number;
    sampleRate: number;
    format: string;
    wordCount: number;
  };
  error?: string;
}

export interface GenerateAiImageResult {
  success: boolean;
  image?: {
    path: string;
    width: number;
    height: number;
    source: string;
  };
  error?: string;
}

export interface FetchStockVideoResult {
  success: boolean;
  video?: {
    path: string;
    duration: number;
    width: number;
    height: number;
    source: string;
  };
  error?: string;
}

export interface SearchStockVideosResult {
  success: boolean;
  videos?: Array<{
    id: number;
    duration: number;
    width: number;
    height: number;
    preview: string;
    url: string;
  }>;
  count?: number;
  error?: string;
}

export interface TestApisResult {
  success: boolean;
  services: {
    ffmpeg: boolean;
    perplexity: boolean;
    tts: boolean;
    pexels: boolean;
    pollinations: boolean;
    youtube: boolean;
  };
  allHealthy: boolean;
}

export interface ListTtsVoicesResult {
  success: boolean;
  voices: Array<{
    languageCodes: string[];
    name: string;
    ssmlGender: string;
    naturalSampleRateHertz: number;
  }>;
  recommended: Array<{
    name: string;
    languageCode: string;
    gender: string;
    description: string;
  }>;
}

// Union type for all tool results
export type McpToolResult =
  | GenerateVideoResult
  | GenerateScriptResult
  | GenerateAudioResult
  | GenerateAiImageResult
  | FetchStockVideoResult
  | SearchStockVideosResult
  | TestApisResult
  | ListTtsVoicesResult;



