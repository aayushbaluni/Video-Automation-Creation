import { z } from 'zod';
import { config as dotenvConfig } from 'dotenv';
import { resolve, join } from 'path';

// Load environment variables
dotenvConfig();

/**
 * Environment variable schema with validation
 */
const envSchema = z.object({
  // Perplexity AI
  PERPLEXITY_API_KEY: z.string().min(1, 'Perplexity API key is required'),

  // Google Sheets (Service Account)
  GOOGLE_SHEETS_ID: z.string().optional(),
  GOOGLE_SERVICE_ACCOUNT_EMAIL: z.string().optional(),
  GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: z.string().optional(),

  // Google Cloud TTS
  GOOGLE_CLOUD_TTS_API_KEY: z.string().min(1, 'Google Cloud TTS API key is required'),
  TTS_VOICE: z.string().default('en-US-Neural2-J'), // More enthusiastic, natural voice
  TTS_SPEAKING_RATE: z.coerce.number().default(0.95), // Slightly slower for natural pacing
  TTS_PITCH: z.coerce.number().default(-1), // Slightly lower pitch for warmth

  // Pexels
  PEXELS_API_KEY: z.string().min(1, 'Pexels API key is required'),

  // Pollinations.ai (FREE - no API key needed!)
  // STABILITY_API_KEY kept for backward compatibility but not required
  STABILITY_API_KEY: z.string().optional(),

  // YouTube OAuth (Optional - only needed for YouTube upload)
  YOUTUBE_CLIENT_ID: z.string().optional(),
  YOUTUBE_CLIENT_SECRET: z.string().optional(),
  YOUTUBE_REFRESH_TOKEN: z.string().optional(),
  YOUTUBE_ACCESS_TOKEN: z.string().optional(),
  YOUTUBE_TOKEN_EXPIRES_AT: z.coerce.number().optional().default(0),
  YOUTUBE_CHANNEL_ID: z.string().optional(),

  // Directories
  OUTPUT_DIR: z.string().default('./output'),
  TEMP_DIR: z.string().default('./temp'),
  CACHE_DIR: z.string().default('./cache'),
  IMAGE_CACHE_DIR: z.string().optional(),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

  // Video settings
  VIDEO_WIDTH: z.coerce.number().default(1080),
  VIDEO_HEIGHT: z.coerce.number().default(1920),
  VIDEO_FPS: z.coerce.number().default(30),
  VIDEO_MAX_DURATION: z.coerce.number().default(59),

  // API Server Settings
  API_PORT: z.coerce.number().default(3000),
  API_HOST: z.string().default('0.0.0.0'),
  API_KEYS: z.string().optional(), // Format: key1:scope1:scope2,key2:scope1
  API_RATE_LIMIT_REQUESTS: z.coerce.number().default(100),
  API_RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60000),
  CORS_ORIGINS: z.string().default('*'),

  // MCP Server Settings
  MCP_PORT: z.coerce.number().default(3001),
  MCP_API_KEY: z.string().optional(),

  // Database Settings (PostgreSQL)
  DATABASE_URL: z.string().optional(),
  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.coerce.number().default(5432),
  DB_NAME: z.string().default('video_automation'),
  DB_USER: z.string().default('postgres'),
  DB_PASSWORD: z.string().default('postgres'),
  DATABASE_SSL: z.string().default('false'),

  // JWT Settings - REQUIRED in production
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),

  // Email/SMTP Settings
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_SECURE: z.string().default('false'),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  EMAIL_FROM: z.string().default('Video Automation <noreply@example.com>'),

  // App Settings
  APP_URL: z.string().default('http://localhost:3000'),
  EMAIL_VERIFY_REDIRECT: z.string().optional(),

  // Admin Setup - NO defaults for security
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().min(12, 'ADMIN_PASSWORD must be at least 12 characters').optional(),
  ADMIN_NAME: z.string().optional(),

  // Image Racing Settings (6-API system)
  ENABLE_IMAGE_RACING: z.string().default('true'),
  PROVIDER_TIMEOUT: z.coerce.number().default(45000),
  HUGGINGFACE_TOKEN: z.string().optional(),
  HF_MODEL: z.string().default('black-forest-labs/FLUX.1-schnell'),

  // Image Cache Settings
  IMAGE_CACHE_ENABLED: z.string().default('true'),
  IMAGE_CACHE_TTL_HOURS: z.coerce.number().default(720), // 30 days

  // AWS S3 Settings
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  AWS_S3_BUCKET: z.string().optional(),
  AWS_S3_REGION: z.string().default('us-east-1'),
  AWS_S3_ENDPOINT: z.string().optional(),
  AWS_CLOUDFRONT_URL: z.string().optional(),
  ENABLE_S3_UPLOAD: z.string().default('false'),

  // Job Queue Settings
  JOB_RETENTION_HOURS: z.coerce.number().default(24),
  ASSET_RETENTION_HOURS: z.coerce.number().default(2),

  // Webhook Settings
  WEBHOOK_TIMEOUT_MS: z.coerce.number().default(30000),
  WEBHOOK_RETRY_COUNT: z.coerce.number().default(3),
});

type EnvConfig = z.infer<typeof envSchema>;

/**
 * Parse and validate environment variables
 */
function parseEnv(): EnvConfig {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const errors = result.error.errors.map((e) => `  - ${e.path.join('.')}: ${e.message}`);
    throw new Error(`Environment validation failed:\n${errors.join('\n')}\n\nPlease check your .env file.`);
  }

  return result.data;
}

/**
 * Application configuration
 */
const cacheDir = resolve(process.env['CACHE_DIR'] || './cache');
const imageCacheDir = resolve(process.env['IMAGE_CACHE_DIR'] || join(cacheDir, 'images'));

export const config = {
  // Parsed environment
  env: parseEnv(),

  // API endpoints
  apis: {
    perplexity: 'https://api.perplexity.ai/chat/completions',
    pollinations: 'https://image.pollinations.ai/prompt', // FREE, no API key needed!
    pexels: 'https://api.pexels.com/videos/search',
    googleTTS: 'https://texttospeech.googleapis.com/v1/text:synthesize',
    youtube: {
      token: 'https://oauth2.googleapis.com/token',
      upload: 'https://www.googleapis.com/upload/youtube/v3/videos',
    },
  },

  // Video settings
  video: {
    width: 1080,
    height: 1920,
    fps: 30,
    maxDuration: 59,
    aspectRatio: '9:16',
    format: 'mp4',
    codec: 'libx264',
    audioCodec: 'aac',
  },

  // Scene defaults
  scenes: {
    pexelsDuration: 8, // seconds for stock video scenes
    aiImageDuration: 1.2, // seconds for flash AI image at scene start
    transitionDuration: 0.25,
    kenBurnsZoom: 1.06, // 6% subtle zoom for Ken Burns effect
  },

  // Retry configuration
  retry: {
    maxAttempts: 3,
    initialDelay: 1000,
    maxDelay: 10000,
    backoffFactor: 2,
  },

  // Paths
  paths: {
    output: resolve(process.env['OUTPUT_DIR'] || './output'),
    temp: resolve(process.env['TEMP_DIR'] || './temp'),
    credentials: resolve('./credentials'),
    cache: cacheDir,
  },

  // Prompt templates
  prompts: {
    scriptGeneration: `Write a 45-second YouTube Short script about: {TOPIC}

CRITICAL RULES:
1. Write EXACTLY 5 sections, each with its own [VISUAL:], [STYLE:], and [PEXELS:] tag
2. NO bullet points, NO numbered lists in the narration
3. Flow naturally like telling a story - NO "first, second, third"
4. Each section = 1-2 punchy sentences + [VISUAL:] + [STYLE:] + [PEXELS:]
5. Write casually like a TikTok creator, not corporate

OUTPUT THIS EXACT STRUCTURE (5 visuals required):

[00:00] Yo, {shocking hook that grabs attention instantly}
[VISUAL: {detailed AI image prompt - photorealistic, specific subject, lighting, mood}]
[STYLE: {short style cue like "photorealistic cinematic", "documentary", "3d render"}]
[PEXELS: {2-3 word search query for stock video, e.g. "technology office", "space galaxy", "cooking kitchen"}]

[00:08] {Smoothly transition to the first key insight}
[VISUAL: {detailed AI image prompt matching the narration content exactly}]
[STYLE: {short style cue matching the visual}]
[PEXELS: {2-3 word search query that matches this specific scene}]

[00:18] And here's what's wild - {second interesting point}
[VISUAL: {detailed AI image prompt for this exact topic}]
[STYLE: {short style cue matching the visual}]
[PEXELS: {2-3 word search query for relevant stock footage}]

[00:28] {Build to the most mind-blowing fact}
[VISUAL: {detailed AI image prompt showing this specific concept}]
[STYLE: {short style cue matching the visual}]
[PEXELS: {2-3 word search query matching the content}]

[00:38] {Quick wrap-up} Drop a comment with your thoughts!
[VISUAL: Subscribe button glowing, notification bell, thumbs up, social media engagement]
[STYLE: photorealistic cinematic]
[PEXELS: subscribe button animation]

VISUAL TAG RULES:
- Be SPECIFIC to the narration content - if talking about "food in India", show Indian food
- Include: subject, setting, lighting, mood, style
- Examples:
  - Bad: "Technology visualization" (too generic)
  - Good: "Indian chef cooking biryani in traditional kitchen, warm golden lighting, steam rising from pot, photorealistic"
  - Bad: "Space visual" (too generic)  
  - Good: "Black hole with swirling orange accretion disk, stars being pulled in, deep space background, cinematic"

PEXELS TAG RULES:
- Use 2-3 SPECIFIC words that will find relevant stock video
- Match the ACTUAL subject being discussed
- Examples:
  - Bad: "technology" (too generic)
  - Good: "indian street food", "taj mahal", "space rocket launch", "hospital surgery", "electric car charging"

STYLE TAG RULES:
- Keep it short (2-5 words)
- Examples: "photorealistic cinematic", "documentary", "editorial", "3d render", "illustration"
- If unsure, use "photorealistic cinematic"

REMEMBER: 
- Must have EXACTLY 5 [VISUAL:] tags, 5 [STYLE:] tags, AND 5 [PEXELS:] tags
- Each visual must DIRECTLY relate to what's being said in that scene
- Pexels queries should find REAL footage of the actual subject`,
  },

  // Keywords for classification
  classification: {
    specificKeywords: [
      'neural network',
      'hologram',
      'visualization',
      'ai brain',
      'data flow',
      'algorithm',
      'futuristic interface',
      'digital',
      'abstract',
      'cyber',
      'tech visualization',
      'glowing',
      'particle',
      '3d render',
      'technical diagram',
      'blockchain',
      'quantum',
      'matrix',
      'code visualization',
      'network topology',
      'machine learning',
      'deep learning',
      'robotic',
      'automation',
      'circuit',
      'microchip',
      'processor',
      'binary',
      'encryption',
    ],
  },

  // API Server Configuration
  api: {
    port: parseInt(process.env['API_PORT'] || '3000', 10),
    host: process.env['API_HOST'] || '0.0.0.0',
    rateLimit: {
      requests: parseInt(process.env['API_RATE_LIMIT_REQUESTS'] || '100', 10),
      windowMs: parseInt(process.env['API_RATE_LIMIT_WINDOW_MS'] || '60000', 10),
    },
    corsOrigins: (process.env['CORS_ORIGINS'] || '*').split(',').map(s => s.trim()),
  },

  // MCP Server Configuration
  mcp: {
    port: parseInt(process.env['MCP_PORT'] || '3001', 10),
    apiKey: process.env['MCP_API_KEY'],
  },

  // Job Queue Configuration
  jobs: {
    retentionHours: parseInt(process.env['JOB_RETENTION_HOURS'] || '24', 10),
    assetRetentionHours: parseInt(process.env['ASSET_RETENTION_HOURS'] || '2', 10),
  },

  // Webhook Configuration
  webhooks: {
    timeoutMs: parseInt(process.env['WEBHOOK_TIMEOUT_MS'] || '30000', 10),
    retryCount: parseInt(process.env['WEBHOOK_RETRY_COUNT'] || '3', 10),
  },

  // Database Configuration
  database: {
    host: process.env['DB_HOST'] || 'localhost',
    port: parseInt(process.env['DB_PORT'] || '5432', 10),
    name: process.env['DB_NAME'] || 'video_automation',
    user: process.env['DB_USER'] || 'postgres',
    password: process.env['DB_PASSWORD'] || 'postgres',
    ssl: process.env['DATABASE_SSL'] === 'true',
  },

  // JWT Configuration - Secret is REQUIRED
  jwt: {
    secret: process.env['JWT_SECRET']!,
    accessTokenExpiry: '15m',
    refreshTokenExpiry: '7d',
  },

  // Email Configuration
  email: {
    host: process.env['SMTP_HOST'],
    port: parseInt(process.env['SMTP_PORT'] || '587', 10),
    secure: process.env['SMTP_SECURE'] === 'true',
    user: process.env['SMTP_USER'],
    pass: process.env['SMTP_PASS'],
    from: process.env['EMAIL_FROM'] || 'Video Automation <noreply@example.com>',
  },

  // App Configuration
  app: {
    url: process.env['APP_URL'] || 'http://localhost:3000',
    emailVerifyRedirect: process.env['EMAIL_VERIFY_REDIRECT'],
  },

  // AWS S3 Configuration
  s3: {
    enabled: process.env['ENABLE_S3_UPLOAD'] === 'true',
    accessKeyId: process.env['AWS_ACCESS_KEY_ID'],
    secretAccessKey: process.env['AWS_SECRET_ACCESS_KEY'],
    bucket: process.env['AWS_S3_BUCKET'],
    region: process.env['AWS_S3_REGION'] || 'us-east-1',
    endpoint: process.env['AWS_S3_ENDPOINT'],
    cloudfrontUrl: process.env['AWS_CLOUDFRONT_URL'],
  },

  // Image Racing Configuration (6-API system)
  imageRacing: {
    enabled: process.env['ENABLE_IMAGE_RACING'] !== 'false',
    timeout: parseInt(process.env['PROVIDER_TIMEOUT'] || '45000', 10),
    huggingfaceToken: process.env['HUGGINGFACE_TOKEN'],
    huggingfaceModel: process.env['HF_MODEL'] || 'black-forest-labs/FLUX.1-schnell',
  },

  // Cache Configuration
  cache: {
    images: {
      enabled: process.env['IMAGE_CACHE_ENABLED'] !== 'false',
      ttlHours: parseInt(process.env['IMAGE_CACHE_TTL_HOURS'] || '720', 10),
      dir: imageCacheDir,
    },
  },
};

/**
 * Parse API keys from environment variable
 * Format: key1:scope1:scope2,key2:scope3
 */
export function parseApiKeys(): Map<string, Set<string>> {
  const keysMap = new Map<string, Set<string>>();
  const keysString = process.env['API_KEYS'] || '';
  
  if (!keysString) return keysMap;
  
  const keyEntries = keysString.split(',').map(s => s.trim()).filter(Boolean);
  
  for (const entry of keyEntries) {
    const parts = entry.split(':');
    const key = parts[0];
    const scopes = new Set(parts.slice(1));
    
    // If no scopes specified, default to 'all' access
    if (scopes.size === 0) {
      scopes.add('admin');
    }
    
    if (key) {
      keysMap.set(key, scopes);
    }
  }
  
  return keysMap;
}

export type Config = typeof config;
