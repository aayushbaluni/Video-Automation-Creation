import { mkdir, rm, access, readdir, stat } from 'fs/promises';
import { join, dirname } from 'path';
import { config } from '../config/index.js';
import { logger } from './logger.js';

/**
 * Ensure directory exists, create if not
 */
export async function ensureDirectory(dirPath: string): Promise<void> {
  try {
    await access(dirPath);
  } catch {
    await mkdir(dirPath, { recursive: true });
    logger.debug(`Created directory: ${dirPath}`);
  }
}

/**
 * Ensure all required directories exist
 */
export async function ensureDirectories(): Promise<void> {
  await ensureDirectory(config.paths.output);
  await ensureDirectory(config.paths.temp);
  await ensureDirectory(config.paths.credentials);
  await ensureDirectory(config.paths.cache);
  await ensureDirectory(config.cache.images.dir);
}

/**
 * Clean temporary files
 */
export async function cleanTempFiles(): Promise<void> {
  try {
    await rm(config.paths.temp, { recursive: true, force: true });
    await ensureDirectory(config.paths.temp);
    logger.debug('Cleaned temp directory');
  } catch (error) {
    logger.warn('Failed to clean temp directory', { error });
  }
}

/**
 * Generate unique filename
 */
export function generateFilename(prefix: string, extension: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${timestamp}_${random}.${extension}`;
}

/**
 * Get file path in temp directory
 */
export function getTempPath(filename: string): string {
  return join(config.paths.temp, filename);
}

/**
 * Get file path in output directory
 */
export function getOutputPath(filename: string): string {
  return join(config.paths.output, filename);
}

/**
 * Parse timestamp string to seconds
 * Format: [MM:SS] or [00:00]
 */
export function parseTimestamp(timestamp: string): number {
  const match = timestamp.match(/\[?(\d{1,2}):(\d{2})\]?/);
  if (!match) return 0;

  const minutes = parseInt(match[1] ?? '0', 10);
  const seconds = parseInt(match[2] ?? '0', 10);
  return minutes * 60 + seconds;
}

/**
 * Format seconds to MM:SS
 */
export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Sleep for specified milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry function with exponential backoff
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: {
    maxAttempts?: number;
    initialDelay?: number;
    maxDelay?: number;
    backoffFactor?: number;
    retryCondition?: (error: unknown) => boolean;
    onRetry?: (attempt: number, error: unknown) => void;
  } = {}
): Promise<T> {
  const {
    maxAttempts = config.retry.maxAttempts,
    initialDelay = config.retry.initialDelay,
    maxDelay = config.retry.maxDelay,
    backoffFactor = config.retry.backoffFactor,
    retryCondition = () => true,
    onRetry,
  } = options;

  let lastError: unknown;
  let delay = initialDelay;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt === maxAttempts || !retryCondition(error)) {
        throw error;
      }

      if (onRetry) {
        onRetry(attempt, error);
      }

      logger.debug(`Retry attempt ${attempt}/${maxAttempts}, waiting ${delay}ms`);
      await sleep(delay);
      delay = Math.min(delay * backoffFactor, maxDelay);
    }
  }

  throw lastError;
}

/**
 * Calculate cost based on usage
 */
export function calculateCost(usage: {
  perplexityTokens?: number;
  ttsCharacters?: number;
  stabilityImages?: number;
}): { perplexity: number; tts: number; stabilityAI: number; total: number } {
  // Approximate costs
  const perplexity = ((usage.perplexityTokens || 0) / 1000) * 0.002; // ~$0.002 per 1K tokens
  const tts = ((usage.ttsCharacters || 0) / 1_000_000) * 16; // $16 per 1M characters
  const stabilityAI = (usage.stabilityImages || 0) * 0.04; // $0.04 per image

  return {
    perplexity: Math.round(perplexity * 10000) / 10000,
    tts: Math.round(tts * 10000) / 10000,
    stabilityAI: Math.round(stabilityAI * 10000) / 10000,
    total: Math.round((perplexity + tts + stabilityAI) * 10000) / 10000,
  };
}

/**
 * Sanitize filename
 */
export function sanitizeFilename(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9-_]/g, '_')
    .replace(/_+/g, '_')
    .substring(0, 100);
}

/**
 * Extract text content from script (without visual tags)
 */
/**
 * Extract ONLY the spoken narration text from a script
 * Removes all metadata: timestamps, [VISUAL:], [PEXELS:], formatting, etc.
 */
export function extractNarrationText(script: string): string {
  let text = script
    // Remove all bracketed tags: [VISUAL:...], [PEXELS:...], [00:00], etc.
    .replace(/\[VISUAL:[^\]]*\]/gi, '')
    .replace(/\[PEXELS:[^\]]*\]/gi, '')
    .replace(/\[STYLE:[^\]]*\]/gi, '')
    .replace(/\[\d{2}:\d{2}\]/g, '')
    .replace(/\[[^\]]*\]/g, '') // Any other bracketed content
    // Remove markdown formatting
    .replace(/\*\*([^*]+)\*\*/g, '$1') // Bold
    .replace(/\*([^*]+)\*/g, '$1') // Italic
    .replace(/_([^_]+)_/g, '$1') // Underline/italic
    .replace(/~~([^~]+)~~/g, '$1') // Strikethrough
    // Remove quotes that might be wrapping sentences
    .replace(/^["']|["']$/gm, '')
    // Clean up whitespace
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  
  // Log the cleaned text for debugging
  if (text.length > 0) {
    logger.debug('Extracted narration text', { 
      originalLength: script.length, 
      cleanedLength: text.length,
      preview: text.substring(0, 100) + '...'
    });
  }
  
  return text;
}

/**
 * Get file size in MB
 */
export async function getFileSizeMB(filePath: string): Promise<number> {
  const stats = await stat(filePath);
  return Math.round((stats.size / (1024 * 1024)) * 100) / 100;
}

/**
 * List files in directory
 */
export async function listFiles(dirPath: string, extension?: string): Promise<string[]> {
  try {
    const files = await readdir(dirPath);
    if (extension) {
      return files.filter((f) => f.endsWith(extension));
    }
    return files;
  } catch {
    return [];
  }
}

/**
 * Ensure parent directory exists for a file
 */
export async function ensureParentDir(filePath: string): Promise<void> {
  await ensureDirectory(dirname(filePath));
}

