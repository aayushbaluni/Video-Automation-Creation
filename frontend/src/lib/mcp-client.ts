/**
 * MCP (Model Context Protocol) Client Library
 * 
 * Provides type-safe methods to interact with MCP functionality via the backend API
 */

import { api } from './api-client';
import type {
  McpToolsResponse,
  McpStatusResponse,
  McpTestToolResponse,
  GenerateVideoRequest,
  GenerateScriptRequest,
  GenerateAudioRequest,
  GenerateAiImageRequest,
  FetchStockVideoRequest,
  SearchStockVideosRequest,
  GenerateVideoResult,
  GenerateScriptResult,
  GenerateAudioResult,
  GenerateAiImageResult,
  FetchStockVideoResult,
  SearchStockVideosResult,
  TestApisResult,
  ListTtsVoicesResult,
} from '@/types/mcp';

/**
 * MCP API Client
 * 
 * Provides methods to:
 * - List available MCP tools
 * - Check MCP server status
 * - Test individual MCP tools
 */
export const mcpApi = {
  /**
   * List all available MCP tools with their schemas
   */
  listTools: () => 
    api.request<McpToolsResponse>('/mcp/tools'),

  /**
   * Check MCP server health and service availability
   */
  getStatus: () => 
    api.request<McpStatusResponse>('/mcp/status'),

  /**
   * Test a specific MCP tool with provided arguments
   */
  testTool: (toolName: string, args: Record<string, unknown>) =>
    api.request<McpTestToolResponse>('/mcp/test-tool', {
      method: 'POST',
      body: JSON.stringify({ toolName, arguments: args }),
    }),

  /**
   * Test generate_video tool
   */
  testGenerateVideo: (args: GenerateVideoRequest) =>
    api.request<{ tool: string; result: GenerateVideoResult; metadata: { executionTime: number; timestamp: string } }>('/mcp/test-tool', {
      method: 'POST',
      body: JSON.stringify({ toolName: 'generate_video', arguments: args }),
    }),

  /**
   * Test generate_script tool
   */
  testGenerateScript: (args: GenerateScriptRequest) =>
    api.request<{ tool: string; result: GenerateScriptResult; metadata: { executionTime: number; timestamp: string } }>('/mcp/test-tool', {
      method: 'POST',
      body: JSON.stringify({ toolName: 'generate_script', arguments: args }),
    }),

  /**
   * Test generate_audio tool
   */
  testGenerateAudio: (args: GenerateAudioRequest) =>
    api.request<{ tool: string; result: GenerateAudioResult; metadata: { executionTime: number; timestamp: string } }>('/mcp/test-tool', {
      method: 'POST',
      body: JSON.stringify({ toolName: 'generate_audio', arguments: args }),
    }),

  /**
   * Test generate_ai_image tool
   */
  testGenerateAiImage: (args: GenerateAiImageRequest) =>
    api.request<{ tool: string; result: GenerateAiImageResult; metadata: { executionTime: number; timestamp: string } }>('/mcp/test-tool', {
      method: 'POST',
      body: JSON.stringify({ toolName: 'generate_ai_image', arguments: args }),
    }),

  /**
   * Test fetch_stock_video tool
   */
  testFetchStockVideo: (args: FetchStockVideoRequest) =>
    api.request<{ tool: string; result: FetchStockVideoResult; metadata: { executionTime: number; timestamp: string } }>('/mcp/test-tool', {
      method: 'POST',
      body: JSON.stringify({ toolName: 'fetch_stock_video', arguments: args }),
    }),

  /**
   * Test search_stock_videos tool
   */
  testSearchStockVideos: (args: SearchStockVideosRequest) =>
    api.request<{ tool: string; result: SearchStockVideosResult; metadata: { executionTime: number; timestamp: string } }>('/mcp/test-tool', {
      method: 'POST',
      body: JSON.stringify({ toolName: 'search_stock_videos', arguments: args }),
    }),

  /**
   * Test test_apis tool
   */
  testApis: () =>
    api.request<{ tool: string; result: TestApisResult; metadata: { executionTime: number; timestamp: string } }>('/mcp/test-tool', {
      method: 'POST',
      body: JSON.stringify({ toolName: 'test_apis', arguments: {} }),
    }),

  /**
   * Test list_tts_voices tool
   */
  listVoices: () =>
    api.request<{ tool: string; result: ListTtsVoicesResult; metadata: { executionTime: number; timestamp: string } }>('/mcp/test-tool', {
      method: 'POST',
      body: JSON.stringify({ toolName: 'list_tts_voices', arguments: {} }),
    }),
};

/**
 * MCP Tool Categories for UI organization
 */
export const MCP_TOOL_CATEGORIES = {
  PIPELINE: {
    name: 'Pipeline',
    description: 'Full video generation pipeline',
    tools: ['generate_video'],
    icon: 'Zap',
  },
  CONTENT: {
    name: 'Content Generation',
    description: 'Script and audio generation',
    tools: ['generate_script', 'generate_audio'],
    icon: 'FileText',
  },
  MEDIA: {
    name: 'Media Assets',
    description: 'Images and video sourcing',
    tools: ['generate_ai_image', 'fetch_stock_video', 'search_stock_videos'],
    icon: 'Image',
  },
  SYSTEM: {
    name: 'System',
    description: 'Testing and diagnostics',
    tools: ['test_apis', 'list_tts_voices'],
    icon: 'Settings',
  },
} as const;

/**
 * Get example arguments for a tool (useful for playground UI)
 */
export function getToolExampleArgs(toolName: string): Record<string, unknown> {
  const examples: Record<string, Record<string, unknown>> = {
    generate_video: {
      topic: '5 amazing facts about quantum computing',
      uploadToYouTube: false,
    },
    generate_script: {
      topic: 'How electric cars work',
    },
    generate_audio: {
      text: 'Welcome to this amazing video!',
    },
    generate_ai_image: {
      prompt: 'Futuristic city at sunset',
      width: 1080,
      height: 1920,
    },
    fetch_stock_video: {
      query: 'technology office people working',
      duration: 10,
    },
    search_stock_videos: {
      query: 'nature mountains landscape',
      perPage: 5,
    },
    test_apis: {},
    list_tts_voices: {},
  };

  return examples[toolName] || {};
}

/**
 * Validate tool arguments against schema
 */
export function validateToolArgs(
  toolName: string,
  args: Record<string, unknown>,
  schema: { required: string[]; properties: Record<string, unknown> }
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check required fields
  for (const field of schema.required) {
    if (!(field in args) || args[field] === undefined || args[field] === null) {
      errors.push(`Missing required field: ${field}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Format MCP tool result for display
 */
export function formatToolResult(toolName: string, result: unknown): string {
  try {
    return JSON.stringify(result, null, 2);
  } catch {
    return String(result);
  }
}

/**
 * Get tool description with examples
 */
export function getToolDocumentation(toolName: string): {
  description: string;
  usage: string;
  examples: string[];
} {
  const docs: Record<string, { description: string; usage: string; examples: string[] }> = {
    generate_video: {
      description: 'Generates a complete YouTube Short video from a topic. Runs the full pipeline including script generation, audio synthesis, media sourcing, rendering, and optional YouTube upload.',
      usage: 'Provide a topic and optional configuration. The tool will create a complete video ready for upload.',
      examples: [
        'Generate a video about "5 facts about space exploration"',
        'Create an unlisted video about "How to cook pasta" with captions',
        'Make a private video about "Benefits of meditation"',
      ],
    },
    generate_script: {
      description: 'Generates a structured video script with narration and visual descriptions for each scene.',
      usage: 'Provide a topic and receive a JSON script with scenes, narration, and timing.',
      examples: [
        'Generate a script about "Introduction to Python programming"',
        'Create a script for "Top 5 travel destinations in Europe"',
      ],
    },
    generate_audio: {
      description: 'Converts text to natural-sounding speech using Google Cloud TTS with word-level timing.',
      usage: 'Provide text and optionally specify a voice. Returns audio file with timing data.',
      examples: [
        'Convert "Hello, welcome to my channel" to speech',
        'Generate audio with a female voice',
      ],
    },
    generate_ai_image: {
      description: 'Generates AI images from text prompts using Pollinations.ai (free, no API key needed).',
      usage: 'Provide a prompt and optional dimensions. Returns a high-quality AI-generated image.',
      examples: [
        'Generate "A futuristic robot in a neon city"',
        'Create a portrait-oriented image of "Mountain landscape at sunrise"',
      ],
    },
    fetch_stock_video: {
      description: 'Fetches a stock video from Pexels matching a search query and target duration.',
      usage: 'Provide a search query and target duration. Returns a downloaded video file.',
      examples: [
        'Fetch a 10-second video of "people working in office"',
        'Get stock footage of "ocean waves crashing"',
      ],
    },
    search_stock_videos: {
      description: 'Searches for stock videos without downloading. Returns metadata and preview URLs.',
      usage: 'Provide a search query and number of results. Browse videos before downloading.',
      examples: [
        'Search for "technology startup office"',
        'Find videos about "nature wildlife animals"',
      ],
    },
    test_apis: {
      description: 'Tests connectivity and health of all external services (Perplexity, Google TTS, Pexels, Pollinations, YouTube, FFmpeg).',
      usage: 'No arguments required. Returns health status of each service.',
      examples: [
        'Check if all APIs are working',
        'Verify service connectivity',
      ],
    },
    list_tts_voices: {
      description: 'Lists all available Text-to-Speech voices with language codes, gender, and sample rates.',
      usage: 'No arguments required. Returns a comprehensive list of voices.',
      examples: [
        'See all available TTS voices',
        'Find recommended voices for video narration',
      ],
    },
  };

  return docs[toolName] || {
    description: 'No documentation available',
    usage: 'See tool schema for details',
    examples: [],
  };
}



