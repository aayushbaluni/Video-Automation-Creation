#!/usr/bin/env npx ts-node
/**
 * Standalone Test script for Image Racing System
 * 
 * Tests multiple image providers without loading full config.
 * 
 * Usage: npm run test:image-race
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve, join } from 'path';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import axios from 'axios';
import * as crypto from 'crypto';
import { InferenceClient } from '@huggingface/inference';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = resolve(__dirname, '../..');

// Load env
dotenv.config({ path: join(projectRoot, '.env') });

// ============================================================
// Inline provider implementations
// ============================================================

interface ProviderResult {
  success: boolean;
  provider: string;
  imageUrl?: string;
  imageData?: Buffer;
  durationMs: number;
  error?: string;
}

const TIMEOUT = 90000;

// Track suspicious image hashes
const suspiciousHashes = new Set<string>();

function isPollnationsRateLimitImage(imageData: Buffer): boolean {
  const size = imageData.length;
  
  // Known rate limit image size ranges
  if (size >= 1300000 && size <= 1500000) {
    const hashChunk = imageData.subarray(0, Math.min(10240, size));
    const hash = crypto.createHash('md5').update(hashChunk).digest('hex');
    
    if (suspiciousHashes.has(hash)) {
      return true;
    }
    
    // First time seeing this exact size range, mark as suspicious
    suspiciousHashes.add(hash);
    console.log(`  ⚠️  Suspicious image (${size} bytes, hash: ${hash.substring(0, 8)}...)`);
  }
  
  if (size < 60000) {
    return true;
  }
  
  return false;
}

// Provider 1: Pollinations
async function testPollinations(prompt: string): Promise<ProviderResult> {
  const start = Date.now();
  const providerName = 'pollinations';
  
  try {
    console.log(`  → ${providerName}: Starting...`);
    
    const seed = Math.floor(Math.random() * 999999);
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&seed=${seed}&nologo=true&model=flux`;
    
    const response = await axios.get(url, {
      timeout: TIMEOUT,
      responseType: 'arraybuffer',
      maxRedirects: 10,
      headers: {
        'Accept': 'image/png,image/*',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
    });
    
    const imageData = Buffer.from(response.data);
    
    if (isPollnationsRateLimitImage(imageData)) {
      throw new Error('Rate limit detected');
    }
    
    const duration = Date.now() - start;
    console.log(`  ✓ ${providerName}: Success in ${duration}ms (${imageData.length} bytes)`);
    
    return {
      success: true,
      provider: providerName,
      imageData,
      imageUrl: url,
      durationMs: duration,
    };
  } catch (error: any) {
    const duration = Date.now() - start;
    console.log(`  ✗ ${providerName}: Failed - ${error.message}`);
    return { success: false, provider: providerName, error: error.message, durationMs: duration };
  }
}

// Provider 2: Stable Horde
async function testStableHorde(prompt: string): Promise<ProviderResult> {
  const start = Date.now();
  const providerName = 'stable_horde';
  
  try {
    console.log(`  → ${providerName}: Starting...`);
    
    const apiKey = process.env['STABLE_HORDE_KEY'] || '0000000000';
    
    const submitResponse = await axios.post(
      'https://stablehorde.net/api/v2/generate/async',
      {
        prompt: prompt,
        params: {
          width: 1024,
          height: 1024,
          steps: 30,
          cfg_scale: 7.5,
          sampler_name: 'k_euler',
        },
        nsfw: false,
        censor_nsfw: true,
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
    if (!jobId) throw new Error('No job ID');
    
    console.log(`  → ${providerName}: Job ${jobId}, polling...`);
    
    // Poll for completion
    const maxWait = 120000;
    const pollStart = Date.now();
    
    while (Date.now() - pollStart < maxWait) {
      await new Promise(r => setTimeout(r, 5000));
      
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
          console.log(`  ✓ ${providerName}: Success in ${duration}ms (${imageData.length} bytes)`);
          return {
            success: true,
            provider: providerName,
            imageData,
            imageUrl: `stablehorde://${jobId}`,
            durationMs: duration,
          };
        }
      }
      
      if (checkResp.data?.faulted) throw new Error('Job faulted');
      
      const pos = checkResp.data?.queue_position;
      if (pos) console.log(`  → ${providerName}: Queue position ${pos}`);
    }
    
    throw new Error('Timeout');
  } catch (error: any) {
    const duration = Date.now() - start;
    console.log(`  ✗ ${providerName}: Failed - ${error.message}`);
    return { success: false, provider: providerName, error: error.message, durationMs: duration };
  }
}

// Provider 3: HuggingFace (Official SDK with providers)
async function testHuggingFace(prompt: string): Promise<ProviderResult> {
  const start = Date.now();
  const providerName = 'huggingface';
  
  const token = process.env['HUGGINGFACE_TOKEN'];
  if (!token) {
    console.log(`  ⊘ ${providerName}: Skipped (no HUGGINGFACE_TOKEN)`);
    return { success: false, provider: providerName, error: 'No token', durationMs: 0 };
  }
  
  try {
    console.log(`  → ${providerName}: Starting (SDK with providers)...`);
    
    const client = new InferenceClient(token);
    
    // Try different inference providers
    const providers = ['nscale', 'fal-ai', 'replicate'] as const;
    
    for (const provider of providers) {
      try {
        console.log(`  → ${providerName}: Trying ${provider}...`);
        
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
          console.log(`  ✓ ${providerName}: Success with ${provider} in ${duration}ms (${imageData.length} bytes)`);
          return {
            success: true,
            provider: `${providerName}_${provider}`,
            imageData,
            imageUrl: `hf://${provider}/FLUX.1-schnell`,
            durationMs: duration,
          };
        }
      } catch (e: any) {
        console.log(`  → ${providerName}: ${provider} - ${e.message}`);
      }
    }
    
    throw new Error('All providers failed');
  } catch (error: any) {
    const duration = Date.now() - start;
    console.log(`  ✗ ${providerName}: Failed - ${error.message}`);
    return { success: false, provider: providerName, error: error.message, durationMs: duration };
  }
}

// Provider 4: Together.ai
async function testTogetherAi(prompt: string): Promise<ProviderResult> {
  const start = Date.now();
  const providerName = 'together_ai';
  
  const apiKey = process.env['TOGETHER_API_KEY'];
  if (!apiKey) {
    console.log(`  ⊘ ${providerName}: Skipped (no TOGETHER_API_KEY)`);
    return { success: false, provider: providerName, error: 'No API key', durationMs: 0 };
  }
  
  try {
    console.log(`  → ${providerName}: Starting...`);
    
    const response = await axios.post(
      'https://api.together.xyz/v1/images/generations',
      {
        model: 'black-forest-labs/FLUX.1-schnell-Free',
        prompt: prompt,
        width: 1024,
        height: 1024,
        steps: 4,
        n: 1,
        response_format: 'b64_json',
      },
      {
        timeout: TIMEOUT,
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );
    
    const b64 = response.data?.data?.[0]?.b64_json;
    if (!b64) throw new Error('No image data');
    
    const imageData = Buffer.from(b64, 'base64');
    const duration = Date.now() - start;
    console.log(`  ✓ ${providerName}: Success in ${duration}ms (${imageData.length} bytes)`);
    
    return {
      success: true,
      provider: providerName,
      imageData,
      imageUrl: 'together://flux',
      durationMs: duration,
    };
  } catch (error: any) {
    const duration = Date.now() - start;
    console.log(`  ✗ ${providerName}: Failed - ${error.message}`);
    return { success: false, provider: providerName, error: error.message, durationMs: duration };
  }
}

// ============================================================
// Race Logic
// ============================================================

async function raceProviders(prompt: string): Promise<{
  success: boolean;
  winner?: ProviderResult;
  allResults: ProviderResult[];
  imagePath?: string;
}> {
  const providers = [
    testPollinations,
    testStableHorde,
    testHuggingFace,
    testTogetherAi,
  ];
  
  console.log(`\n🏁 Starting race with ${providers.length} providers...\n`);
  
  // Start all in parallel
  const tasks = providers.map(fn => fn(prompt));
  
  const allResults: ProviderResult[] = [];
  let winner: ProviderResult | undefined;
  
  // Race for first success
  const racePromise = new Promise<ProviderResult | null>((resolve) => {
    let settled = 0;
    
    tasks.forEach(task => {
      task.then(result => {
        settled++;
        allResults.push(result);
        
        if (result.success && !winner) {
          winner = result;
          resolve(result);
        }
        
        if (settled === tasks.length && !winner) {
          resolve(null);
        }
      });
    });
  });
  
  const raceWinner = await racePromise;
  
  // Wait for all to complete for logging
  await Promise.allSettled(tasks);
  
  // Save if success
  let imagePath: string | undefined;
  if (raceWinner?.success && raceWinner.imageData) {
    const outputDir = join(projectRoot, 'temp');
    if (!existsSync(outputDir)) {
      await mkdir(outputDir, { recursive: true });
    }
    imagePath = join(outputDir, `test_race_${Date.now()}.png`);
    await writeFile(imagePath, raceWinner.imageData);
  }
  
  return {
    success: !!raceWinner?.success,
    winner: raceWinner || undefined,
    allResults,
    imagePath,
  };
}

// ============================================================
// Main
// ============================================================

async function main() {
  console.log('\n' + '='.repeat(60));
  console.log('  🏁 IMAGE RACING SYSTEM TEST');
  console.log('='.repeat(60));
  
  console.log('\nConfigured API Keys:');
  console.log(`  • HUGGINGFACE_TOKEN: ${process.env['HUGGINGFACE_TOKEN'] ? '✓ Set' : '✗ Not set'}`);
  console.log(`  • TOGETHER_API_KEY: ${process.env['TOGETHER_API_KEY'] ? '✓ Set' : '✗ Not set'}`);
  console.log(`  • STABLE_HORDE_KEY: ${process.env['STABLE_HORDE_KEY'] || '0000000000 (anonymous)'}`);
  
  const testPrompt = 'A majestic mountain landscape at golden hour, photorealistic, 8k';
  
  console.log(`\n📝 Test Prompt: "${testPrompt}"`);
  console.log('\n' + '-'.repeat(60));
  
  const startTime = Date.now();
  
  try {
    const result = await raceProviders(testPrompt);
    const totalTime = Date.now() - startTime;
    
    console.log('\n' + '='.repeat(60));
    
    if (result.success && result.winner) {
      console.log('\n✅ RACE COMPLETED SUCCESSFULLY!\n');
      console.log(`  🏆 Winner: ${result.winner.provider}`);
      console.log(`  ⏱️  Time: ${result.winner.durationMs}ms`);
      console.log(`  📁 Saved: ${result.imagePath || 'N/A'}`);
      console.log(`  ⌛ Total: ${totalTime}ms`);
    } else {
      console.log('\n❌ RACE FAILED - All providers failed\n');
      console.log(`  Total time: ${totalTime}ms`);
      
      console.log('\n  Results:');
      for (const r of result.allResults) {
        const icon = r.success ? '✓' : '✗';
        console.log(`    ${icon} ${r.provider}: ${r.error || 'OK'}`);
      }
      
      console.log('\n  💡 TIP: Add API keys to .env for more providers:');
      console.log('     - HUGGINGFACE_TOKEN (free at huggingface.co)');
      console.log('     - TOGETHER_API_KEY (free at together.ai)');
    }
  } catch (error: any) {
    console.error('\n❌ Test crashed:', error.message);
  }
  
  console.log('\n' + '='.repeat(60) + '\n');
}

main().catch(console.error);
