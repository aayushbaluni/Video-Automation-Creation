#!/usr/bin/env node

/**
 * AI Video Automation MCP Server
 * 
 * Model Context Protocol server for AI agent integration
 * Supports API key authentication via MCP_API_KEY environment variable
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';

import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';
import { ensureDirectories } from '../utils/helpers.js';

// Import services
import { perplexityService } from '../services/perplexity.js';
import { ttsService } from '../services/tts.js';
import { pexelsService } from '../services/pexels.js';
import { pollinationsService } from '../services/pollinations.js';
import { ffmpegService } from '../services/ffmpeg.js';
import { youtubeService } from '../services/youtube.js';
import { pipelineOrchestrator } from '../pipeline/orchestrator.js';
import { validateKey, hasScope } from '../services/keyService.js';
import { trackUsage, calculateCost } from '../services/usageService.js';
import { testConnection } from '../db/index.js';

// API key info for the session
let apiKeyInfo: {
  keyId: string;
  userId: string;
  scopes: string[];
  rateLimit: number;
} | null = null;

/**
 * Define MCP Tools
 */
const TOOLS: Tool[] = [
  {
    name: 'authenticate',
    description: 'Authenticate with an API key to enable usage tracking and access control. Required for production use.',
    inputSchema: {
      type: 'object',
      properties: {
        apiKey: {
          type: 'string',
          description: 'Your API key (va_live_xxx or va_test_xxx)',
        },
      },
      required: ['apiKey'],
    },
  },
  {
    name: 'generate_video',
    description: 'Generate a complete YouTube Short video from a topic. This runs the full pipeline: script generation, audio, media, rendering, and optionally upload to YouTube.',
    inputSchema: {
      type: 'object',
      properties: {
        topic: {
          type: 'string',
          description: 'The topic for the video (e.g., "How AI is changing healthcare")',
        },
        title: {
          type: 'string',
          description: 'Optional custom title for the video',
        },
        privacyStatus: {
          type: 'string',
          enum: ['private', 'unlisted', 'public'],
          description: 'YouTube privacy status (default: private)',
        },
        uploadToYouTube: {
          type: 'boolean',
          description: 'Whether to upload to YouTube (default: true)',
        },
        enableCaptions: {
          type: 'boolean',
          description: 'Enable TikTok-style captions (default: false)',
        },
      },
      required: ['topic'],
    },
  },
  {
    name: 'generate_script',
    description: 'Generate a video script with visual descriptions for each scene. Returns structured script data that can be used for further processing.',
    inputSchema: {
      type: 'object',
      properties: {
        topic: {
          type: 'string',
          description: 'The topic to generate a script about',
        },
      },
      required: ['topic'],
    },
  },
  {
    name: 'generate_audio',
    description: 'Convert text to speech audio using Google Cloud TTS. Returns audio file information and word-level timing data.',
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'The text to convert to speech',
        },
      },
      required: ['text'],
    },
  },
  {
    name: 'generate_ai_image',
    description: 'Generate an AI image from a text prompt using Pollinations.ai (free, no API key needed).',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: {
          type: 'string',
          description: 'The image generation prompt',
        },
        width: {
          type: 'number',
          description: 'Image width in pixels (default: 1080)',
        },
        height: {
          type: 'number',
          description: 'Image height in pixels (default: 1920 for portrait)',
        },
        model: {
          type: 'string',
          enum: ['flux', 'turbo', 'flux-realism', 'flux-3d'],
          description: 'AI model to use (default: flux)',
        },
      },
      required: ['prompt'],
    },
  },
  {
    name: 'fetch_stock_video',
    description: 'Fetch a stock video from Pexels matching a search query.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query for the video (e.g., "technology office people")',
        },
        duration: {
          type: 'number',
          description: 'Target duration in seconds (default: 10)',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'search_stock_videos',
    description: 'Search for stock videos without downloading. Returns video metadata and previews.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query',
        },
        perPage: {
          type: 'number',
          description: 'Number of results (default: 5, max: 20)',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'test_apis',
    description: 'Test all API connections and return their status.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'list_tts_voices',
    description: 'List available TTS voices for audio generation.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

/**
 * Handle tool calls
 */
/**
 * Check if tool requires specific scope and user is authenticated
 */
function checkScope(toolName: string): { allowed: boolean; error?: string } {
  const scopeMap: Record<string, string> = {
    generate_video: 'pipeline:execute',
    generate_script: 'script:write',
    generate_audio: 'audio:write',
    generate_ai_image: 'media:write',
    fetch_stock_video: 'media:write',
    search_stock_videos: 'media:read',
  };

  const requiredScope = scopeMap[toolName];
  
  // Tools without scope requirements
  if (!requiredScope) {
    return { allowed: true };
  }

  // If no API key configured, allow (for backwards compatibility in development)
  if (!apiKeyInfo) {
    const mcpApiKey = process.env.MCP_API_KEY;
    if (!mcpApiKey) {
      return { allowed: true }; // No key required in dev mode
    }
    return {
      allowed: false,
      error: 'Authentication required. Use the authenticate tool with your API key.',
    };
  }

  // Check scope
  if (!hasScope(apiKeyInfo.scopes, requiredScope)) {
    return {
      allowed: false,
      error: `Missing required scope: ${requiredScope}`,
    };
  }

  return { allowed: true };
}

async function handleToolCall(name: string, args: Record<string, unknown>): Promise<string> {
  logger.debug('MCP tool call', { tool: name, args });

  try {
    // Handle authentication
    if (name === 'authenticate') {
      const apiKey = args.apiKey as string;
      if (!apiKey) {
        return JSON.stringify({
          success: false,
          error: 'API key is required',
        });
      }

      const keyInfo = await validateKey(apiKey);
      if (!keyInfo) {
        return JSON.stringify({
          success: false,
          error: 'Invalid API key',
        });
      }

      apiKeyInfo = keyInfo;
      logger.info('MCP authenticated', { userId: keyInfo.userId, keyId: keyInfo.keyId });

      return JSON.stringify({
        success: true,
        message: 'Authenticated successfully',
        scopes: keyInfo.scopes,
      });
    }

    // Check scope for protected tools
    const scopeCheck = checkScope(name);
    if (!scopeCheck.allowed) {
      return JSON.stringify({
        success: false,
        error: scopeCheck.error,
      });
    }

    switch (name) {
      case 'generate_video': {
        const result = await pipelineOrchestrator.run({
          topic: args.topic as string,
          title: args.title as string | undefined,
          privacyStatus: (args.privacyStatus as 'private' | 'unlisted' | 'public') || 'private',
          uploadToYouTube: args.uploadToYouTube !== false,
          logToSheets: true,
          enableCaptions: args.enableCaptions === true,
        });

        // Track usage if authenticated
        if (apiKeyInfo) {
          trackUsage({
            userId: apiKeyInfo.userId,
            apiKeyId: apiKeyInfo.keyId,
            endpoint: 'mcp:generate_video',
            method: 'TOOL',
            statusCode: result.success ? 200 : 500,
            cost: calculateCost('video:generate'),
            metadata: { topic: args.topic, videoId: result.videoId },
          }).catch(() => {});
        }

        if (result.success) {
          return JSON.stringify({
            success: true,
            videoId: result.videoId,
            videoPath: result.videoPath,
            title: result.title,
            duration: result.duration,
            cost: result.cost,
            watchUrl: result.videoId ? `https://youtube.com/shorts/${result.videoId}` : undefined,
          });
        } else {
          return JSON.stringify({
            success: false,
            errors: result.errors,
          });
        }
      }

      case 'generate_script': {
        const result = await perplexityService.generateScript(args.topic as string);
        if (result.success) {
          return JSON.stringify({
            success: true,
            script: {
              title: result.data.title,
              topic: result.data.topic,
              scenes: result.data.scenes,
              totalDuration: result.data.totalDuration,
            },
          });
        } else {
          return JSON.stringify({
            success: false,
            error: result.error.message,
          });
        }
      }

      case 'generate_audio': {
        const result = await ttsService.generateAudio(args.text as string);
        if (result.success) {
          const duration = await ffmpegService.getAudioDuration(result.data.localPath);
          return JSON.stringify({
            success: true,
            audio: {
              path: result.data.localPath,
              duration,
              sampleRate: result.data.sampleRate,
              format: result.data.format,
              wordCount: result.data.wordTimings?.length || 0,
            },
          });
        } else {
          return JSON.stringify({
            success: false,
            error: result.error.message,
          });
        }
      }

      case 'generate_ai_image': {
        const result = await pollinationsService.generateImage(args.prompt as string, {
          width: (args.width as number) || 1080,
          height: (args.height as number) || 1920,
          model: (args.model as 'flux' | 'turbo' | 'flux-realism' | 'flux-3d') || 'flux',
        });
        if (result.success) {
          return JSON.stringify({
            success: true,
            image: {
              path: result.data.localPath,
              width: result.data.width,
              height: result.data.height,
              source: 'pollinations',
            },
          });
        } else {
          return JSON.stringify({
            success: false,
            error: result.error.message,
          });
        }
      }

      case 'fetch_stock_video': {
        const result = await pexelsService.fetchVideoForDescription(
          args.query as string,
          0,
          (args.duration as number) || 10
        );
        if (result.success) {
          return JSON.stringify({
            success: true,
            video: {
              path: result.data.localPath,
              duration: result.data.duration,
              width: result.data.width,
              height: result.data.height,
              source: 'pexels',
            },
          });
        } else {
          return JSON.stringify({
            success: false,
            error: result.error.message,
          });
        }
      }

      case 'search_stock_videos': {
        const result = await pexelsService.searchVideos(args.query as string, {
          perPage: Math.min((args.perPage as number) || 5, 20),
        });
        if (result.success) {
          return JSON.stringify({
            success: true,
            videos: result.data.map(v => ({
              id: v.id,
              duration: v.duration,
              width: v.width,
              height: v.height,
              preview: v.image,
              url: v.url,
            })),
            count: result.data.length,
          });
        } else {
          return JSON.stringify({
            success: false,
            error: result.error.message,
          });
        }
      }

      case 'test_apis': {
        const [ffmpeg, perplexity, tts, pexels, pollinations, youtube] = await Promise.all([
          ffmpegService.testInstallation().catch(() => false),
          perplexityService.testConnection().catch(() => false),
          ttsService.testConnection().catch(() => false),
          pexelsService.testConnection().catch(() => false),
          pollinationsService.testConnection().catch(() => false),
          youtubeService.testConnection().catch(() => false),
        ]);

        return JSON.stringify({
          success: true,
          services: {
            ffmpeg,
            perplexity,
            tts,
            pexels,
            pollinations,
            youtube,
          },
          allHealthy: ffmpeg && perplexity && tts && pexels && pollinations && youtube,
        });
      }

      case 'list_tts_voices': {
        const voices = await ttsService.listVoices();
        const recommended = ttsService.getRecommendedVoices();
        return JSON.stringify({
          success: true,
          voices,
          recommended,
        });
      }

      default:
        return JSON.stringify({
          success: false,
          error: `Unknown tool: ${name}`,
        });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error('MCP tool error', { tool: name, error: errorMessage });
    return JSON.stringify({
      success: false,
      error: errorMessage,
    });
  }
}

/**
 * Create and start MCP server
 */
async function main(): Promise<void> {
  try {
    // Ensure directories exist
    await ensureDirectories();

    // Try to connect to database
    const dbConnected = await testConnection().catch(() => false);
    if (dbConnected) {
      console.error('✓ Database connected');
    } else {
      console.error('⚠ Database not connected - usage tracking disabled');
    }

    // Check for pre-configured API key
    const mcpApiKey = process.env.MCP_API_KEY;
    if (mcpApiKey) {
      const keyInfo = await validateKey(mcpApiKey);
      if (keyInfo) {
        apiKeyInfo = keyInfo;
        console.error('✓ Authenticated with API key');
      } else {
        console.error('⚠ Invalid MCP_API_KEY - authentication required');
      }
    }

    // Create MCP server
    const server = new Server(
      {
        name: 'ai-video-automation',
        version: '2.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    // Handle list tools request
    server.setRequestHandler(ListToolsRequestSchema, async () => {
      return { tools: TOOLS };
    });

    // Handle tool calls
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      const result = await handleToolCall(name, args || {});

      return {
        content: [
          {
            type: 'text',
            text: result,
          },
        ],
      };
    });

    // Connect to stdio transport
    const transport = new StdioServerTransport();
    await server.connect(transport);

    logger.info('MCP Server started', { name: 'ai-video-automation', version: '2.0.0' });
    
    // Log to stderr so it doesn't interfere with MCP protocol
    console.error(`
🤖 AI Video Automation MCP Server

   Tools available:
   - authenticate       Authenticate with API key
   - generate_video     Full pipeline video generation
   - generate_script    Script generation only
   - generate_audio     Text-to-speech
   - generate_ai_image  AI image generation
   - fetch_stock_video  Stock video fetching
   - search_stock_videos Stock video search
   - test_apis          Test API connections
   - list_tts_voices    List TTS voices

   Authentication: ${apiKeyInfo ? '✓ Authenticated' : '○ Use authenticate tool'}

   Ready for MCP connections...
`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error('Failed to start MCP server', { error: errorMessage });
    process.exit(1);
  }
}

// Handle errors
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', { error: error.message });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection', { reason });
  process.exit(1);
});

// Start server
main();

