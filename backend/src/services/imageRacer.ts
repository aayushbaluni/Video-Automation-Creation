/**
 * Image Racer Service
 * 
 * Races multiple free image generation APIs simultaneously.
 * Returns the FIRST successful response.
 * 
 * Strategy:
 * - Launch all providers in parallel
 * - Return immediately when first one succeeds
 * - The rest continue in background but we don't wait for them
 * 
 * Result: Fastest possible image generation
 * Cost: $0 (all APIs are free)
 */

import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';
import { nanoid } from 'nanoid';
import { logger } from '../utils/logger.js';
import { imageProviders, ProviderResult, getProviderNames, getProviderInfo } from './imageProviders.js';
import { config } from '../config/index.js';

type ProviderFunction = (prompt: string, width: number, height: number) => Promise<ProviderResult>;

export interface RaceResult {
  success: boolean;
  winner?: ProviderResult;
  imagePath?: string;
  cancelledCount: number;
  totalProviders: number;
  allResults?: ProviderResult[];
  error?: string;
}

export interface RaceOptions {
  prompt: string;
  width?: number;
  height?: number;
  outputDir?: string;
  saveToFile?: boolean;
  excludeProviders?: string[];
}

/**
 * Image Racer - races all 6 providers simultaneously
 */
class ImageRacer {
  /**
   * Race all 6 image providers simultaneously
   * Returns the first successful result
   */
  async race(options: RaceOptions): Promise<RaceResult> {
    const {
      prompt,
      width = 1080,
      height = 1920,
      outputDir = config.paths.temp,
      saveToFile = true,
      excludeProviders = [],
    } = options;

    const startTime = Date.now();
    const providerNames = getProviderNames().filter(p => !excludeProviders.includes(p));

    logger.info(`🏁 IMAGE RACE START - ${providerNames.length} providers`);
    logger.info(`   Prompt: "${prompt.substring(0, 60)}..."`);
    logger.info(`   Providers: ${providerNames.join(', ')}`);

    // Create provider tasks using the actual function references
    const providerTasks = providerNames.map(async (providerName) => {
      // Access provider directly - getProviderNames() returns Object.keys(imageProviders)
      // so the names match exactly
      const providerFn = imageProviders[providerName as keyof typeof imageProviders] as ProviderFunction | undefined;
      
      if (!providerFn || typeof providerFn !== 'function') {
        logger.warn(`Provider '${providerName}' not found or not a function`);
        return {
          success: false,
          provider: providerName,
          error: 'Provider not found',
          durationMs: 0,
        } as ProviderResult;
      }
      
      try {
        const result = await providerFn(prompt, width, height);
        return result;
      } catch (error: any) {
        return {
          success: false,
          provider: providerName,
          error: error.message || 'Unknown error',
          durationMs: Date.now() - startTime,
        } as ProviderResult;
      }
    });

    // Use Promise.allSettled to get all results, but race for first success
    const allResults: ProviderResult[] = [];
    let winner: ProviderResult | undefined;

    // Create a race that resolves on first success OR all settled
    const racePromise = new Promise<ProviderResult | null>((resolve) => {
      let settledCount = 0;
      const totalCount = providerTasks.length;

      providerTasks.forEach((task, index) => {
        task.then((result) => {
          settledCount++;
          allResults.push(result);

          // Log result
          if (result.success) {
            logger.debug(`   ✓ ${result.provider} succeeded in ${result.durationMs}ms`);
            // First success wins
            if (!winner) {
              winner = result;
              resolve(result);
            }
          } else {
            logger.debug(`   ✗ ${result.provider} failed: ${result.error}`);
          }

          // If all have settled and no winner, resolve with null
          if (settledCount === totalCount && !winner) {
            resolve(null);
          }
        }).catch((error) => {
          settledCount++;
          const failResult: ProviderResult = {
            success: false,
            provider: providerNames[index] || 'unknown',
            error: error.message || 'Unknown error',
            durationMs: Date.now() - startTime,
          };
          allResults.push(failResult);
          logger.debug(`   ✗ ${failResult.provider} exception: ${failResult.error}`);

          if (settledCount === totalCount && !winner) {
            resolve(null);
          }
        });
      });
    });

    // Wait for race to complete
    const raceWinner = await racePromise;
    const totalTime = Date.now() - startTime;
    const cancelledCount = providerTasks.length - allResults.length;

    if (raceWinner && raceWinner.success) {
      logger.info(`🏆 RACE WON! Provider: ${raceWinner.provider} in ${raceWinner.durationMs}ms`);
      logger.info(`   Cancelled: ${cancelledCount} providers (still running)`);
      logger.info(`   Total race time: ${totalTime}ms`);

      // Save to file if requested
      if (saveToFile && raceWinner.imageData) {
        try {
          if (!existsSync(outputDir)) {
            await mkdir(outputDir, { recursive: true });
          }

          const filename = `race_${nanoid(8)}.png`;
          const imagePath = join(outputDir, filename);
          await writeFile(imagePath, raceWinner.imageData);
          
          logger.info(`   Saved to: ${imagePath}`);

          return {
            success: true,
            winner: raceWinner,
            imagePath,
            cancelledCount,
            totalProviders: providerNames.length,
            allResults,
          };
        } catch (error: any) {
          logger.error(`Failed to save image: ${error.message}`);
        }
      }

      return {
        success: true,
        winner: raceWinner,
        cancelledCount,
        totalProviders: providerNames.length,
        allResults,
      };
    }

    // All providers failed - log details
    logger.error(`❌ RACE FAILED - All ${providerNames.length} providers failed!`);
    for (const result of allResults) {
      logger.error(`   - ${result.provider}: ${result.error}`);
    }

    // Try direct Pollinations fallback as last resort
    logger.info(`Attempting direct Pollinations fallback...`);
    try {
      const fallbackResult = await imageProviders.pollinations(prompt, width, height);
      if (fallbackResult.success && fallbackResult.imageData) {
        logger.info(`✓ Pollinations fallback succeeded in ${fallbackResult.durationMs}ms`);
        
        if (saveToFile) {
          if (!existsSync(outputDir)) {
            await mkdir(outputDir, { recursive: true });
          }
          const filename = `fallback_${nanoid(8)}.png`;
          const imagePath = join(outputDir, filename);
          await writeFile(imagePath, fallbackResult.imageData);
          
          return {
            success: true,
            winner: fallbackResult,
            imagePath,
            cancelledCount: 0,
            totalProviders: 1,
            allResults: [...allResults, fallbackResult],
          };
        }

        return {
          success: true,
          winner: fallbackResult,
          cancelledCount: 0,
          totalProviders: 1,
          allResults: [...allResults, fallbackResult],
        };
      }
    } catch (fallbackError: any) {
      logger.error(`Pollinations fallback also failed: ${fallbackError.message}`);
    }

    return {
      success: false,
      cancelledCount: 0,
      totalProviders: providerNames.length,
      allResults,
      error: 'All image providers failed including fallback',
    };
  }

  /**
   * Race with retry logic
   */
  async raceWithRetry(
    options: RaceOptions,
    maxRetries = 2
  ): Promise<RaceResult> {
    let lastError: string | undefined;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      if (attempt > 0) {
        logger.info(`Retry attempt ${attempt}/${maxRetries}...`);
        // Small delay between retries
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      const result = await this.race(options);
      
      if (result.success) {
        return result;
      }
      
      lastError = result.error;
    }

    return {
      success: false,
      cancelledCount: 0,
      totalProviders: getProviderNames().length,
      error: lastError || 'All retries exhausted',
    };
  }

  /**
   * Get provider statistics and info
   */
  getProviders() {
    return getProviderInfo();
  }
}

// Export singleton instance
export const imageRacer = new ImageRacer();

/**
 * Convenience function for quick image generation with retry
 */
export async function generateImageFast(
  prompt: string,
  options?: Partial<RaceOptions>
): Promise<RaceResult> {
  return imageRacer.raceWithRetry({
    prompt,
    ...options,
  }, 1); // 1 retry
}
