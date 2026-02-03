/**
 * MCP (Model Context Protocol) API Routes
 * 
 * These endpoints expose MCP functionality for testing and monitoring
 */

import express, { Request, Response } from 'express';
import { apiKeyAuth } from '../middleware/apiKeyAuth.js';
import { perplexityService } from '../../services/perplexity.js';
import { ttsService } from '../../services/tts.js';
import { pexelsService } from '../../services/pexels.js';
import { pollinationsService } from '../../services/pollinations.js';
import { ffmpegService } from '../../services/ffmpeg.js';
import { youtubeService } from '../../services/youtube.js';
import { pipelineOrchestrator } from '../../pipeline/orchestrator.js';
import { trackUsage, calculateCost } from '../../services/usageService.js';
import { logger } from '../../utils/logger.js';

const router = express.Router();

/**
 * MCP Tool definitions matching the MCP server implementation
 */
const MCP_TOOLS = [
  {
    name: 'authenticate',
    description: 'Authenticate with an API key to enable usage tracking and access control. Required for production use.',
    requiredScopes: [],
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
    requiredScopes: ['pipeline:execute'],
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
    requiredScopes: ['script:write'],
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
    requiredScopes: ['audio:write'],
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'The text to convert to speech',
        },
        voice: {
          type: 'string',
          description: 'Voice ID (e.g., en-US-Neural2-J)',
        },
      },
      required: ['text'],
    },
  },
  {
    name: 'generate_ai_image',
    description: 'Generate an AI image from a text prompt using Pollinations.ai (free, no API key needed).',
    requiredScopes: ['media:write'],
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
    requiredScopes: ['media:write'],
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
    requiredScopes: ['media:read'],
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
    requiredScopes: [],
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'list_tts_voices',
    description: 'List available TTS voices for audio generation.',
    requiredScopes: [],
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

/**
 * GET /mcp/tools
 * List all available MCP tools with their schemas
 */
router.get('/tools', (_req, res) => {
  res.json({
    success: true,
    data: {
      tools: MCP_TOOLS,
      count: MCP_TOOLS.length,
    },
  });
});

/**
 * GET /mcp/status
 * Check MCP server health and service availability
 */
router.get('/status', async (_req, res) => {
  try {
    const [ffmpeg, perplexity, tts, pexels, pollinations, youtube] = await Promise.all([
      ffmpegService.testInstallation().catch(() => false),
      perplexityService.testConnection().catch(() => false),
      ttsService.testConnection().catch(() => false),
      pexelsService.testConnection().catch(() => false),
      pollinationsService.testConnection().catch(() => false),
      youtubeService.testConnection().catch(() => false),
    ]);

    const services = {
      ffmpeg,
      perplexity,
      tts,
      pexels,
      pollinations,
      youtube,
    };

    const allHealthy = Object.values(services).every(Boolean);

    res.json({
      success: true,
      data: {
        mcpServerAvailable: true,
        services,
        allHealthy,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error('MCP status check failed', { error: errorMessage });
    res.status(500).json({
      success: false,
      error: {
        code: 'MCP_STATUS_ERROR',
        message: 'Failed to check MCP status',
        details: { error: errorMessage },
      },
    });
  }
});

/**
 * POST /mcp/test-tool
 * Test a specific MCP tool with provided arguments
 */
router.post('/test-tool', apiKeyAuth(), async (req: Request, res: Response): Promise<void> => {
  try {
    const { toolName, arguments: args } = req.body;

    if (!toolName || typeof toolName !== 'string') {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_TOOL_NAME',
          message: 'Tool name is required and must be a string',
        },
      });
      return;
    }

    const tool = MCP_TOOLS.find((t) => t.name === toolName);
    if (!tool) {
      res.status(404).json({
        success: false,
        error: {
          code: 'TOOL_NOT_FOUND',
          message: `Tool '${toolName}' not found`,
          details: { availableTools: MCP_TOOLS.map((t) => t.name) },
        },
      });
      return;
    }

    // Execute the tool based on its name
    let result;
    const startTime = Date.now();

    switch (toolName) {
      case 'generate_video': {
        const pipelineResult = await pipelineOrchestrator.run({
          topic: args.topic as string,
          title: args.title as string | undefined,
          privacyStatus: (args.privacyStatus as 'private' | 'unlisted' | 'public') || 'private',
          uploadToYouTube: args.uploadToYouTube !== false,
          logToSheets: true,
          enableCaptions: args.enableCaptions === true,
        });

        // Track usage
        if (req.apiKey) {
          trackUsage({
            userId: req.userId!,
            apiKeyId: req.apiKey.id,
            endpoint: 'mcp:generate_video',
            method: 'POST',
            statusCode: pipelineResult.success ? 200 : 500,
            cost: calculateCost('video:generate'),
            metadata: { topic: args.topic, videoId: pipelineResult.videoId },
          }).catch(() => {});
        }

        if (pipelineResult.success) {
          result = {
            success: true,
            videoId: pipelineResult.videoId,
            videoPath: pipelineResult.videoPath,
            title: pipelineResult.title,
            duration: pipelineResult.duration,
            cost: pipelineResult.cost,
            watchUrl: pipelineResult.videoId ? `https://youtube.com/shorts/${pipelineResult.videoId}` : undefined,
          };
        } else {
          result = {
            success: false,
            errors: pipelineResult.errors,
          };
        }
        break;
      }

      case 'generate_script': {
        const scriptResult = await perplexityService.generateScript(args.topic as string);
        if (scriptResult.success) {
          result = {
            success: true,
            script: {
              title: scriptResult.data.title,
              topic: scriptResult.data.topic,
              scenes: scriptResult.data.scenes,
              totalDuration: scriptResult.data.totalDuration,
            },
          };
        } else {
          result = {
            success: false,
            error: scriptResult.error.message,
          };
        }
        break;
      }

      case 'generate_audio': {
        const voiceOption = args.voice ? { voice: args.voice as string } : undefined;
        const audioResult = await ttsService.generateAudio(args.text as string, voiceOption);
        if (audioResult.success) {
          const duration = await ffmpegService.getAudioDuration(audioResult.data.localPath);
          result = {
            success: true,
            audio: {
              path: audioResult.data.localPath,
              duration,
              sampleRate: audioResult.data.sampleRate,
              format: audioResult.data.format,
              wordCount: audioResult.data.wordTimings?.length || 0,
            },
          };
        } else {
          result = {
            success: false,
            error: audioResult.error.message,
          };
        }
        break;
      }

      case 'generate_ai_image': {
        const imageResult = await pollinationsService.generateImage(args.prompt as string, {
          width: (args.width as number) || 1080,
          height: (args.height as number) || 1920,
          model: (args.model as 'flux' | 'turbo' | 'flux-realism' | 'flux-3d') || 'flux',
        });
        if (imageResult.success) {
          result = {
            success: true,
            image: {
              path: imageResult.data.localPath,
              width: imageResult.data.width,
              height: imageResult.data.height,
              source: 'pollinations',
            },
          };
        } else {
          result = {
            success: false,
            error: imageResult.error.message,
          };
        }
        break;
      }

      case 'fetch_stock_video': {
        const videoResult = await pexelsService.fetchVideoForDescription(
          args.query as string,
          0,
          (args.duration as number) || 10
        );
        if (videoResult.success) {
          result = {
            success: true,
            video: {
              path: videoResult.data.localPath,
              duration: videoResult.data.duration,
              width: videoResult.data.width,
              height: videoResult.data.height,
              source: 'pexels',
            },
          };
        } else {
          result = {
            success: false,
            error: videoResult.error.message,
          };
        }
        break;
      }

      case 'search_stock_videos': {
        const searchResult = await pexelsService.searchVideos(args.query as string, {
          perPage: Math.min((args.perPage as number) || 5, 20),
        });
        if (searchResult.success) {
          result = {
            success: true,
            videos: searchResult.data.map((v) => ({
              id: v.id,
              duration: v.duration,
              width: v.width,
              height: v.height,
              preview: v.image,
              url: v.url,
            })),
            count: searchResult.data.length,
          };
        } else {
          result = {
            success: false,
            error: searchResult.error.message,
          };
        }
        break;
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

        result = {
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
        };
        break;
      }

      case 'list_tts_voices': {
        const voices = await ttsService.listVoices();
        const recommended = ttsService.getRecommendedVoices();
        result = {
          success: true,
          voices,
          recommended,
        };
        break;
      }

      default:
        res.status(400).json({
          success: false,
          error: {
            code: 'TOOL_NOT_IMPLEMENTED',
            message: `Tool '${toolName}' is not implemented in the API`,
          },
        });
        return;
    }

    const executionTime = Date.now() - startTime;

    res.json({
      success: true,
      data: {
        tool: toolName,
        result,
        metadata: {
          executionTime,
          timestamp: new Date().toISOString(),
        },
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error('MCP tool test failed', { tool: req.body.toolName, error: errorMessage });
    res.status(500).json({
      success: false,
      error: {
        code: 'MCP_TOOL_ERROR',
        message: 'Failed to execute MCP tool',
        details: { error: errorMessage },
      },
    });
  }
});

export default router;

