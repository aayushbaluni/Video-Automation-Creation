import axios from 'axios';
import { writeFile } from 'fs/promises';
import { config } from '../config/index.js';
import { logger, logAPICall } from '../utils/logger.js';
import { getTempPath, generateFilename, withRetry, ensureParentDir } from '../utils/helpers.js';
import { buildImageCacheKey, readCachedImage, writeCachedImage } from '../utils/imageCache.js';
import type { MediaAsset, Result } from '../types/index.js';
import { ok, err } from '../types/index.js';
import { imageRacer, generateImageFast } from './imageRacer.js';

/**
 * Pollinations.ai Service for FREE AI image generation
 * 
 * Features:
 * - 100% FREE - Community-funded
 * - No API key needed
 * - No signup required
 * - Unlimited generations
 * - High quality images
 */
export class PollinationsService {
  private readonly baseUrl = 'https://image.pollinations.ai/prompt';
  private readonly defaultModel = 'flux';
  private readonly defaultWidth = 1080;
  private readonly defaultHeight = 1920;

  constructor() {
    // No initialization needed - Pollinations is completely free!
    logger.debug('Pollinations.ai service initialized (FREE, no API key needed)');
  }

  /**
   * Generate an AI image from a prompt - 100% FREE!
   */
  async generateImage(
    prompt: string,
    options: {
      width?: number;
      height?: number;
      model?: 'flux' | 'turbo' | 'flux-realism' | 'flux-3d';
      enhance?: boolean;
      nologo?: boolean;
      style?: string;
      cache?: boolean;
    } = {}
  ): Promise<Result<MediaAsset>> {
    const {
      width = this.defaultWidth,
      height = this.defaultHeight,
      model = this.defaultModel,
      enhance = true,
      nologo = true,
      style,
      cache,
    } = options;

    logAPICall('Pollinations', 'generateImage', 'start', { promptLength: prompt.length, model });

    try {
      const useCache = cache !== false;
      const cacheKey = useCache ? buildImageCacheKey({ prompt, width, height, model, style, enhance, nologo }) : '';
      if (useCache) {
        const cached = await readCachedImage(cacheKey);
        if (cached) {
          logAPICall('Pollinations', 'generateImage', 'success', {
            promptLength: prompt.length,
            model,
            cacheHit: true,
            ageMs: cached.ageMs,
          });
          return ok({
            type: 'image',
            source: 'stability',
            localPath: cached.path,
            duration: config.scenes.aiImageDuration,
            width,
            height,
            sceneIndex: 0,
          });
        }
      }

      const enhancedPrompt = this.enhancePrompt(prompt, style);
      const outputPath = getTempPath(generateFilename('pollinations', 'png'));
      await ensureParentDir(outputPath);

      // Build URL with encoded prompt
      const encodedPrompt = encodeURIComponent(enhancedPrompt);
      const url = `${this.baseUrl}/${encodedPrompt}`;
      
      // Build query parameters
      const params = new URLSearchParams({
        width: width.toString(),
        height: height.toString(),
        model,
        enhance: enhance.toString(),
        nologo: nologo.toString(),
      });

      const fullUrl = `${url}?${params.toString()}`;

      // Download image with retry
      const response = await withRetry(
        async () => {
          const res = await axios.get(fullUrl, {
            responseType: 'arraybuffer',
            timeout: 120000, // 2 minute timeout for image generation
            headers: {
              'Accept': 'image/*',
            },
          });
          return res;
        },
        {
          maxAttempts: 3,
          initialDelay: 2000,
          onRetry: (attempt, error) => {
            logger.warn(`Pollinations retry ${attempt}`, { error: error instanceof Error ? error.message : 'Unknown' });
          },
        }
      );

      // Check if we got an image
      const contentType = response.headers['content-type'];
      if (!contentType?.includes('image')) {
        throw new Error(`Expected image, got ${contentType}`);
      }

      // Write image to file
      await writeFile(outputPath, Buffer.from(response.data));
      const cachedPath = useCache ? await writeCachedImage(cacheKey, outputPath) : null;

      const mediaAsset: MediaAsset = {
        type: 'image',
        source: 'stability', // Keep 'stability' for compatibility with existing code
        localPath: cachedPath || outputPath,
        duration: config.scenes.aiImageDuration,
        width,
        height,
        sceneIndex: 0, // Will be set by caller
      };

      logAPICall('Pollinations', 'generateImage', 'success', {
        path: cachedPath || outputPath,
        model,
        free: true,
      });

      return ok(mediaAsset);
    } catch (error) {
      let errorMessage = 'Unknown error';

      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          errorMessage = 'Image generation timed out. Try a simpler prompt.';
        } else if (error.response?.status === 500) {
          errorMessage = 'Pollinations service temporarily unavailable. Retrying...';
        } else {
          errorMessage = error.message;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      logAPICall('Pollinations', 'generateImage', 'error', { error: errorMessage });
      return err(new Error(`Failed to generate image: ${errorMessage}`));
    }
  }

  /**
   * Generate an AI image for a scene
   */
  async generateImageForScene(
    visualDescription: string,
    sceneIndex: number,
    visualStyle?: string,
    cache?: boolean
  ): Promise<Result<MediaAsset>> {
    const result = await this.generateImage(visualDescription, {
      width: 1080,
      height: 1920, // Portrait for YouTube Shorts
      model: 'flux',
      enhance: true,
      nologo: true,
      style: visualStyle,
      cache,
    });

    if (!result.success) {
      return result;
    }

    // Update scene index
    result.data.sceneIndex = sceneIndex;
    return result;
  }

  /**
   * Generate AI image using 6-API racing system with retry
   * 15-20 seconds (vs 2-3 minutes with single API)
   * 
   * Uses: Pollinations, Raphael, digen, Puter, AI Horde, HuggingFace
   * All racing simultaneously - first to respond wins!
   * Includes automatic retry and Pollinations fallback for reliability.
   */
  async generateImageWithRacing(
    prompt: string,
    sceneIndex: number,
    options: {
      width?: number;
      height?: number;
      style?: string;
      cache?: boolean;
    } = {}
  ): Promise<Result<MediaAsset>> {
    const { width = 1080, height = 1920, style, cache } = options;

    logAPICall('ImageRacer', 'race', 'start', { 
      promptLength: prompt.length,
      providers: 6,
    });

    try {
      const useCache = cache !== false;
      const cacheKey = useCache
        ? buildImageCacheKey({
            prompt,
            width,
            height,
            model: 'racing',
            style,
            enhance: true,
            nologo: true,
          })
        : '';
      if (useCache) {
        const cached = await readCachedImage(cacheKey);
        if (cached) {
          logAPICall('ImageRacer', 'race', 'success', {
            promptLength: prompt.length,
            cacheHit: true,
            ageMs: cached.ageMs,
          });
          return ok({
            type: 'image',
            source: 'stability',
            localPath: cached.path,
            duration: config.scenes.aiImageDuration,
            width,
            height,
            sceneIndex,
          });
        }
      }

      const enhancedPrompt = this.enhancePrompt(prompt, style);
      
      // Use raceWithRetry for better reliability
      const result = await imageRacer.raceWithRetry({
        prompt: enhancedPrompt,
        width,
        height,
        saveToFile: true,
        outputDir: config.paths.temp,
      }, 1); // 1 retry

      if (!result.success || !result.winner || !result.imagePath) {
        // Final fallback - try direct Pollinations with simpler prompt
        logger.warn('Racing failed, trying direct Pollinations with simplified prompt...');
        const simplePrompt = prompt.split(',')[0] || prompt; // Use first part of prompt
        const fallbackResult = await this.generateImage(simplePrompt, {
          width,
          height,
          model: 'turbo', // Faster model
          style,
          cache,
        });
        
        if (fallbackResult.success) {
          fallbackResult.data.sceneIndex = sceneIndex;
          logAPICall('ImageRacer', 'fallback', 'success', { 
            method: 'direct-pollinations',
          });
          return fallbackResult;
        }
        
        logAPICall('ImageRacer', 'race', 'error', { 
          failedProviders: result.allResults?.length || 0,
        });
        return err(new Error('All image providers failed including fallback'));
      }

      const cachedPath = useCache ? await writeCachedImage(cacheKey, result.imagePath) : null;
      const mediaAsset: MediaAsset = {
        type: 'image',
        source: 'stability', // Keep for compatibility
        localPath: cachedPath || result.imagePath,
        duration: config.scenes.aiImageDuration,
        width,
        height,
        sceneIndex,
      };

      logAPICall('ImageRacer', 'race', 'success', {
        winner: result.winner.provider,
        durationMs: result.winner.durationMs,
        cancelledProviders: result.cancelledCount,
        path: cachedPath || result.imagePath,
      });

      return ok(mediaAsset);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logAPICall('ImageRacer', 'race', 'error', { error: errorMessage });
      
      // Last resort - try direct Pollinations
      try {
        logger.warn('Racing exception, trying direct Pollinations...');
        const fallbackResult = await this.generateImage(prompt, { width, height, style, cache });
        if (fallbackResult.success) {
          fallbackResult.data.sceneIndex = sceneIndex;
          return fallbackResult;
        }
      } catch {
        // Ignore fallback error
      }
      
      return err(new Error(`Image racing failed: ${errorMessage}`));
    }
  }

  /**
   * Enhance the prompt for better image generation
   */
  private enhancePrompt(prompt: string, style?: string): string {
    const lowerPrompt = prompt.toLowerCase();
    const styleLower = style?.toLowerCase() || '';

    const prefersRealism =
      /photo|photorealistic|realistic|cinematic|documentary|editorial/.test(styleLower) ||
      /photo|photorealistic|realistic/.test(lowerPrompt);
    const prefers3d = /3d|render/.test(styleLower);
    const prefersIllustration = /illustration|illustrative/.test(styleLower);

    let enhancedPrompt = prompt;
    const appendUnique = (value: string) => {
      if (!enhancedPrompt.toLowerCase().includes(value.toLowerCase())) {
        enhancedPrompt += `, ${value}`;
      }
    };

    if (style) {
      appendUnique(style.trim());
    }

    if (prefersRealism) {
      appendUnique('photorealistic');
      appendUnique('natural cinematic lighting');
    } else if (prefers3d) {
      appendUnique('3d render');
    } else if (prefersIllustration) {
      appendUnique('illustration');
    } else {
      appendUnique('digital art');
    }

    appendUnique('high detail');
    appendUnique('vertical 9:16 composition');
    appendUnique('centered subject');

    return enhancedPrompt;
  }

  /**
   * Test the connection - always succeeds since no auth needed
   */
  async testConnection(): Promise<boolean> {
    try {
      // Quick test with a simple prompt
      const testUrl = `${this.baseUrl}/${encodeURIComponent('test image')}?width=256&height=256&model=turbo`;
      
      const response = await axios.head(testUrl, {
        timeout: 10000,
      });

      // Any 2xx or 3xx response means the service is available
      const isAvailable = response.status >= 200 && response.status < 400;
      
      if (isAvailable) {
        logger.info('Pollinations.ai is available (FREE, no API key needed!)');
      }
      
      return isAvailable;
    } catch (error) {
      // Even if HEAD fails, try a simple GET - Pollinations might not support HEAD
      try {
        const testUrl = `${this.baseUrl}/${encodeURIComponent('blue square')}?width=64&height=64&model=turbo`;
        const response = await axios.get(testUrl, {
          responseType: 'arraybuffer',
          timeout: 30000,
        });
        
        const isImage = response.headers['content-type']?.includes('image');
        if (isImage) {
          logger.info('Pollinations.ai is available (FREE, no API key needed!)');
          return true;
        }
      } catch {
        // Ignore inner error
      }
      
      logger.error('Pollinations.ai connection test failed', { error });
      return false;
    }
  }

  /**
   * Get available models
   */
  getAvailableModels(): string[] {
    return ['flux', 'turbo', 'flux-realism', 'flux-3d'];
  }
}

export const pollinationsService = new PollinationsService();

// Export as stabilityService for backward compatibility
export const stabilityService = pollinationsService;
export { PollinationsService as StabilityService };

