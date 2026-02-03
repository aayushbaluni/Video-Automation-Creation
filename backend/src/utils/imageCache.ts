import { createHash } from 'crypto';
import { copyFile, stat } from 'fs/promises';
import { join } from 'path';
import { config } from '../config/index.js';
import { ensureDirectory } from './helpers.js';
import { logger } from './logger.js';

type CacheKeyInput = {
  prompt: string;
  width: number;
  height: number;
  model?: string;
  style?: string;
  enhance?: boolean;
  nologo?: boolean;
};

function normalizePrompt(prompt: string): string {
  return prompt.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function buildImageCacheKey(input: CacheKeyInput): string {
  const payload = {
    prompt: normalizePrompt(input.prompt),
    width: input.width,
    height: input.height,
    model: (input.model || 'flux').toLowerCase(),
    style: (input.style || '').trim().toLowerCase(),
    enhance: Boolean(input.enhance),
    nologo: Boolean(input.nologo),
  };

  return createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 32);
}

function getImageCachePath(key: string): string {
  return join(config.cache.images.dir, `${key}.png`);
}

export async function readCachedImage(key: string): Promise<{ path: string; ageMs: number } | null> {
  if (!config.cache.images.enabled) {
    return null;
  }

  const path = getImageCachePath(key);
  try {
    const stats = await stat(path);
    const ageMs = Date.now() - stats.mtimeMs;
    const ttlMs = config.cache.images.ttlHours * 60 * 60 * 1000;

    if (ageMs > ttlMs) {
      return null;
    }

    return { path, ageMs };
  } catch {
    return null;
  }
}

export async function writeCachedImage(key: string, sourcePath: string): Promise<string | null> {
  if (!config.cache.images.enabled) {
    return null;
  }

  const targetPath = getImageCachePath(key);
  try {
    await ensureDirectory(config.cache.images.dir);
    if (sourcePath === targetPath) {
      return targetPath;
    }

    await copyFile(sourcePath, targetPath);
    return targetPath;
  } catch (error) {
    logger.warn('Failed to write image cache', { error });
    return null;
  }
}
