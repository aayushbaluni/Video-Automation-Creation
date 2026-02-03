/**
 * Image Generation Providers
 * 
 * Multiple DIFFERENT APIs for image generation racing:
 * 1. Pollinations - Primary, uses FLUX
 * 2. StableHorde - Community distributed SD
 * 3. HuggingFace - Inference API (needs token)
 * 4. Craiyon - Free, no signup
 * 5. Lexica - Art-focused
 * 6. GetImg.ai - Free tier
 * 
 * IMPORTANT: Using different services to avoid shared rate limits!
 */

import axios from 'axios';
import { InferenceClient } from '@huggingface/inference';
import { logger } from '../utils/logger.js';
import * as crypto from 'crypto';

export interface ProviderResult {
  success: boolean;
  provider: string;
  imageUrl?: string;
  imageData?: Buffer;
  durationMs: number;
  error?: string;
}

const PROVIDER_TIMEOUT = parseInt(process.env['PROVIDER_TIMEOUT'] || '90000', 10);
const HF_TOKEN = process.env['HUGGINGFACE_TOKEN'];

/**
 * Known hashes of Pollinations rate limit images
 * We hash the first 1KB of the image to detect rate limit pages
 */
const KNOWN_RATE_LIMIT_HASHES = new Set<string>();

/**
 * Check if image appears to be a Pollinations rate limit image
 * by checking for golden/tan color dominance in first bytes
 */
function isPollnationsRateLimitImage(imageData: Buffer): boolean {
  // Check file size - rate limit images are often around 50KB or 1.3-1.4MB
  const size = imageData.length;
  
  // The styled rate limit image is around 1.3-1.5MB
  // Real AI images vary more in size
  if (size >= 1300000 && size <= 1500000) {
    // Check for PNG header and look for patterns
    if (imageData[0] === 0x89 && imageData[1] === 0x50) { // PNG
      // Hash first 10KB to detect repeated rate limit images
      const hashChunk = imageData.subarray(0, Math.min(10240, size));
      const hash = crypto.createHash('md5').update(hashChunk).digest('hex');
      
      // If we've seen this exact start before, it's likely rate limited
      if (KNOWN_RATE_LIMIT_HASHES.has(hash)) {
        logger.debug(`Detected known rate limit image hash: ${hash}`);
        return true;
      }
      
      // Store hash for future detection
      // Note: This works across requests in the same process
      if (size > 1350000 && size < 1450000) {
        // Suspicious size range for rate limit image
        KNOWN_RATE_LIMIT_HASHES.add(hash);
        logger.debug(`Suspicious image size ${size}, hash stored: ${hash}`);
      }
    }
  }
  
  // Check for small rate limit images
  if (size < 60000) {
    return true;
  }
  
  return false;
}

/**
 * Provider 1: Pollinations
 * Free, no signup, uses FLUX model
 */
async function pollinations(prompt: string, width = 1080, height = 1920): Promise<ProviderResult> {
  const start = Date.now();
  const providerName = 'pollinations';
  
  try {
    const encodedPrompt = encodeURIComponent(prompt);
    const seed = Math.floor(Math.random() * 999999);
    // Use different endpoint format to potentially avoid cache
    const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&seed=${seed}&nologo=true&model=flux`;
    
    const response = await axios.get(url, {
      timeout: PROVIDER_TIMEOUT,
      responseType: 'arraybuffer',
      maxRedirects: 10,
      headers: {
        'Accept': 'image/png,image/*',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });
    
    const imageData = Buffer.from(response.data);
    
    // Check for rate limit image
    if (isPollnationsRateLimitImage(imageData)) {
      throw new Error('Rate limit detected');
    }
    
    const duration = Date.now() - start;
    logger.debug(`✓ ${providerName} success in ${duration}ms (${imageData.length} bytes)`);
    
    return {
      success: true,
      provider: providerName,
      imageData,
      imageUrl: url,
      durationMs: duration,
    };
  } catch (error: any) {
    const duration = Date.now() - start;
    logger.debug(`✗ ${providerName} failed in ${duration}ms: ${error.message}`);
    return {
      success: false,
      provider: providerName,
      error: error.message,
      durationMs: duration,
    };
  }
}

/**
 * Provider 2: Stable Horde
 * Community-powered, completely free, anonymous access
 */
async function stableHorde(prompt: string, width = 1080, height = 1920): Promise<ProviderResult> {
  const start = Date.now();
  const providerName = 'stable_horde';
  
  try {
    const apiKey = process.env['STABLE_HORDE_KEY'] || '0000000000';
    
    // Submit job
    const submitResponse = await axios.post(
      'https://stablehorde.net/api/v2/generate/async',
      {
        prompt: prompt,
        params: {
          width: Math.min(width, 1024),
          height: Math.min(height, 1024),
          steps: 30,
          cfg_scale: 7.5,
          sampler_name: 'k_euler',
        },
        nsfw: false,
        censor_nsfw: true,
        trusted_workers: false,
        slow_workers: true,
        models: ['SDXL 1.0'],
      },
      {
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json',
          'apikey': apiKey,
          'Client-Agent': 'VideoAutomation:2.0',
        },
      }
    );
    
    const jobId = submitResponse.data?.id;
    if (!jobId) {
      throw new Error('No job ID returned');
    }
    
    logger.debug(`${providerName} job: ${jobId}`);
    
    // Poll for completion (max 120s)
    const maxWait = 120000;
    const pollStart = Date.now();
    
    while (Date.now() - pollStart < maxWait) {
      await new Promise(r => setTimeout(r, 5000));
      
      try {
        const checkResp = await axios.get(
          `https://stablehorde.net/api/v2/generate/check/${jobId}`,
          { timeout: 10000 }
        );
        
        if (checkResp.data?.done) {
          const resultResp = await axios.get(
            `https://stablehorde.net/api/v2/generate/status/${jobId}`,
            { timeout: 15000 }
          );
          
          const gens = resultResp.data?.generations || [];
          if (gens.length > 0 && gens[0]?.img) {
            const imageData = Buffer.from(gens[0].img, 'base64');
            const duration = Date.now() - start;
            
            logger.debug(`✓ ${providerName} success in ${duration}ms`);
            return {
              success: true,
              provider: providerName,
              imageData,
              imageUrl: `stablehorde://${jobId}`,
              durationMs: duration,
            };
          }
          throw new Error('No image in result');
        }
        
        if (checkResp.data?.faulted) {
          throw new Error('Job faulted');
        }
        
        const pos = checkResp.data?.queue_position;
        if (pos) logger.debug(`${providerName} queue: ${pos}`);
        
      } catch (pollError: any) {
        if (pollError.message !== 'Job faulted') {
          // Continue polling on network errors
          logger.debug(`${providerName} poll error: ${pollError.message}`);
        } else {
          throw pollError;
        }
      }
    }
    
    throw new Error('Timeout');
  } catch (error: any) {
    const duration = Date.now() - start;
    logger.debug(`✗ ${providerName} failed in ${duration}ms: ${error.message}`);
    return {
      success: false,
      provider: providerName,
      error: error.message,
      durationMs: duration,
    };
  }
}

/**
 * Provider 3: HuggingFace Inference (Official SDK with Provider)
 * Requires free token
 * 
 * Uses @huggingface/inference SDK with nscale/fal-ai providers
 */
async function huggingface(prompt: string, _width = 1080, _height = 1920): Promise<ProviderResult> {
  const start = Date.now();
  const providerName = 'huggingface';
  
  if (!HF_TOKEN) {
    return {
      success: false,
      provider: providerName,
      error: 'HUGGINGFACE_TOKEN not set',
      durationMs: 0,
    };
  }
  
  try {
    const client = new InferenceClient(HF_TOKEN);
    
    // Try different providers - nscale, fal-ai, replicate
    const providers = ['nscale', 'fal-ai', 'replicate'] as const;
    
    for (const provider of providers) {
      try {
        logger.debug(`${providerName} trying provider: ${provider}`);
        
        const result: unknown = await client.textToImage({
          provider: provider,
          model: 'black-forest-labs/FLUX.1-schnell',
          inputs: prompt,
          parameters: { 
            num_inference_steps: 4,
          },
        });
        
        // Handle both Blob and string (URL) responses
        let imageData: Buffer;
        if (typeof result === 'object' && result !== null && 'arrayBuffer' in result) {
          // It's a Blob-like object
          const arrayBuffer = await (result as Blob).arrayBuffer();
          imageData = Buffer.from(arrayBuffer);
        } else if (typeof result === 'string') {
          // It's a URL, download the image
          const imgResponse = await axios.get(result, {
            responseType: 'arraybuffer',
            timeout: 30000,
          });
          imageData = Buffer.from(imgResponse.data);
        } else {
          throw new Error('Unexpected response type');
        }
        
        if (imageData.length > 10000) {
          const duration = Date.now() - start;
          logger.debug(`✓ ${providerName} (${provider}) success in ${duration}ms (${imageData.length} bytes)`);
          
          return {
            success: true,
            provider: `${providerName}_${provider}`,
            imageData,
            imageUrl: `hf://${provider}/FLUX.1-schnell`,
            durationMs: duration,
          };
        }
      } catch (providerErr: any) {
        logger.debug(`${providerName} ${provider}: ${providerErr.message}`);
      }
    }
    
    throw new Error('All HF providers failed');
  } catch (error: any) {
    const duration = Date.now() - start;
    logger.debug(`✗ ${providerName} failed in ${duration}ms: ${error.message}`);
    return {
      success: false,
      provider: providerName,
      error: error.message,
      durationMs: duration,
    };
  }
}

/**
 * Provider 4: Together.ai (Free tier - 25 calls/min)
 * Fast inference, FLUX and SDXL models
 */
async function togetherAi(prompt: string, width = 1024, height = 1024): Promise<ProviderResult> {
  const start = Date.now();
  const providerName = 'together_ai';
  
  const apiKey = process.env['TOGETHER_API_KEY'];
  if (!apiKey) {
    return {
      success: false,
      provider: providerName,
      error: 'TOGETHER_API_KEY not set',
      durationMs: 0,
    };
  }
  
  try {
    const response = await axios.post(
      'https://api.together.xyz/v1/images/generations',
      {
        model: 'black-forest-labs/FLUX.1-schnell-Free',
        prompt: prompt,
        width: Math.min(width, 1024),
        height: Math.min(height, 1024),
        steps: 4,
        n: 1,
        response_format: 'b64_json',
      },
      {
        timeout: PROVIDER_TIMEOUT,
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );
    
    const b64 = response.data?.data?.[0]?.b64_json;
    if (!b64) {
      throw new Error('No image in response');
    }
    
    const imageData = Buffer.from(b64, 'base64');
    const duration = Date.now() - start;
    
    logger.debug(`✓ ${providerName} success in ${duration}ms`);
    return {
      success: true,
      provider: providerName,
      imageData,
      imageUrl: 'together://flux.1-schnell',
      durationMs: duration,
    };
  } catch (error: any) {
    const duration = Date.now() - start;
    logger.debug(`✗ ${providerName} failed in ${duration}ms: ${error.message}`);
    return {
      success: false,
      provider: providerName,
      error: error.message,
      durationMs: duration,
    };
  }
}

/**
 * Provider 5: Replicate (Free tier with credit)
 * High quality models
 */
async function replicate(prompt: string, width = 1024, height = 1024): Promise<ProviderResult> {
  const start = Date.now();
  const providerName = 'replicate';
  
  const apiKey = process.env['REPLICATE_API_TOKEN'];
  if (!apiKey) {
    return {
      success: false,
      provider: providerName,
      error: 'REPLICATE_API_TOKEN not set',
      durationMs: 0,
    };
  }
  
  try {
    // Use SDXL Lightning (fast)
    const response = await axios.post(
      'https://api.replicate.com/v1/predictions',
      {
        version: 'a0ef4a8f5ad85d7a7de5b2ca94d93f4d2dbd0e4c3d9bfcb4890db2a9d10f8a1e',
        input: {
          prompt: prompt,
          width: Math.min(width, 1024),
          height: Math.min(height, 1024),
          num_inference_steps: 4,
        },
      },
      {
        timeout: 30000,
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );
    
    const predictionId = response.data?.id;
    if (!predictionId) {
      throw new Error('No prediction ID');
    }
    
    // Poll for result
    const maxWait = 60000;
    const pollStart = Date.now();
    
    while (Date.now() - pollStart < maxWait) {
      await new Promise(r => setTimeout(r, 2000));
      
      const statusResp = await axios.get(
        `https://api.replicate.com/v1/predictions/${predictionId}`,
        {
          timeout: 10000,
          headers: { 'Authorization': `Bearer ${apiKey}` },
        }
      );
      
      if (statusResp.data?.status === 'succeeded') {
        const outputUrl = statusResp.data?.output?.[0] || statusResp.data?.output;
        if (outputUrl) {
          const imgResp = await axios.get(outputUrl, {
            responseType: 'arraybuffer',
            timeout: 30000,
          });
          
          const duration = Date.now() - start;
          logger.debug(`✓ ${providerName} success in ${duration}ms`);
          
          return {
            success: true,
            provider: providerName,
            imageData: Buffer.from(imgResp.data),
            imageUrl: outputUrl,
            durationMs: duration,
          };
        }
      }
      
      if (statusResp.data?.status === 'failed') {
        throw new Error('Prediction failed');
      }
    }
    
    throw new Error('Timeout');
  } catch (error: any) {
    const duration = Date.now() - start;
    logger.debug(`✗ ${providerName} failed in ${duration}ms: ${error.message}`);
    return {
      success: false,
      provider: providerName,
      error: error.message,
      durationMs: duration,
    };
  }
}

/**
 * Provider 6: DeepAI (Free tier)
 */
async function deepAi(prompt: string, _width = 1024, _height = 1024): Promise<ProviderResult> {
  const start = Date.now();
  const providerName = 'deepai';
  
  const apiKey = process.env['DEEPAI_API_KEY'];
  if (!apiKey) {
    return {
      success: false,
      provider: providerName,
      error: 'DEEPAI_API_KEY not set',
      durationMs: 0,
    };
  }
  
  try {
    const FormData = (await import('form-data')).default;
    const form = new FormData();
    form.append('text', prompt);
    
    const response = await axios.post(
      'https://api.deepai.org/api/text2img',
      form,
      {
        timeout: PROVIDER_TIMEOUT,
        headers: {
          ...form.getHeaders(),
          'api-key': apiKey,
        },
      }
    );
    
    const outputUrl = response.data?.output_url;
    if (!outputUrl) {
      throw new Error('No output URL');
    }
    
    const imgResp = await axios.get(outputUrl, {
      responseType: 'arraybuffer',
      timeout: 30000,
    });
    
    const duration = Date.now() - start;
    logger.debug(`✓ ${providerName} success in ${duration}ms`);
    
    return {
      success: true,
      provider: providerName,
      imageData: Buffer.from(imgResp.data),
      imageUrl: outputUrl,
      durationMs: duration,
    };
  } catch (error: any) {
    const duration = Date.now() - start;
    logger.debug(`✗ ${providerName} failed in ${duration}ms: ${error.message}`);
    return {
      success: false,
      provider: providerName,
      error: error.message,
      durationMs: duration,
    };
  }
}

/**
 * All providers export
 */
export const imageProviders = {
  pollinations,
  stableHorde,
  huggingface,
  togetherAi,
  replicate,
  deepAi,
};

/**
 * Get provider names
 */
export function getProviderNames(): string[] {
  return Object.keys(imageProviders);
}

/**
 * Get provider info
 */
export function getProviderInfo() {
  return [
    { name: 'pollinations', speed: '20-45s', free: true, keyRequired: false, note: 'FLUX model' },
    { name: 'stableHorde', speed: '30-120s', free: true, keyRequired: false, note: 'Community SDXL' },
    { name: 'huggingface', speed: '20-60s', free: true, keyRequired: true, note: 'HF_TOKEN needed' },
    { name: 'togetherAi', speed: '5-15s', free: true, keyRequired: true, note: 'TOGETHER_API_KEY' },
    { name: 'replicate', speed: '10-30s', free: true, keyRequired: true, note: 'REPLICATE_API_TOKEN' },
    { name: 'deepAi', speed: '10-20s', free: true, keyRequired: true, note: 'DEEPAI_API_KEY' },
  ];
}
