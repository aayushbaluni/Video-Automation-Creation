/**
 * API Key Management Service
 */

import {
  createApiKey,
  findApiKeyByHash,
  findApiKeyById,
  findApiKeysByUser,
  updateApiKey,
  deleteApiKey,
  countUserKeys,
  toPublicApiKey,
  ApiKeyPublic,
} from '../repositories/apiKeyRepository.js';
import { findUserById } from '../repositories/userRepository.js';
import { generateApiKey, hashApiKey } from '../utils/crypto.js';
import { logger } from '../utils/logger.js';

const MAX_KEYS_PER_USER = 10;

export interface CreateKeyResult {
  key: ApiKeyPublic;
  secretKey: string; // Only shown once!
}

export type ApiKeyScope = 
  | 'script:read'
  | 'script:write'
  | 'audio:read'
  | 'audio:write'
  | 'media:read'
  | 'media:write'
  | 'video:read'
  | 'video:write'
  | 'youtube:read'
  | 'youtube:write'
  | 'pipeline:execute'
  | 'usage:read'
  | '*'; // All scopes

const VALID_SCOPES: ApiKeyScope[] = [
  'script:read',
  'script:write',
  'audio:read',
  'audio:write',
  'media:read',
  'media:write',
  'video:read',
  'video:write',
  'youtube:read',
  'youtube:write',
  'pipeline:execute',
  'usage:read',
  '*',
];

/**
 * Create a new API key for a user
 */
export async function createKey(
  userId: string,
  name: string,
  scopes: string[],
  options: {
    rateLimit?: number;
    expiresAt?: Date;
    isTest?: boolean;
  } = {}
): Promise<CreateKeyResult> {
  // Validate user exists
  const user = await findUserById(userId);
  if (!user) {
    throw new Error('User not found');
  }
  
  // Check key limit
  const keyCount = await countUserKeys(userId);
  if (keyCount >= MAX_KEYS_PER_USER) {
    throw new Error(`Maximum ${MAX_KEYS_PER_USER} API keys allowed per user`);
  }
  
  // Validate scopes
  const validatedScopes = validateScopes(scopes);
  
  // Generate key
  const { key: secretKey, prefix, hash } = generateApiKey(options.isTest);
  
  // Store key
  const apiKey = await createApiKey({
    user_id: userId,
    key_hash: hash,
    key_prefix: prefix,
    name,
    scopes: validatedScopes,
    rate_limit: options.rateLimit,
    expires_at: options.expiresAt,
  });
  
  logger.info('API key created', { userId, keyId: apiKey.id, name });
  
  return {
    key: toPublicApiKey(apiKey),
    secretKey, // Only returned once!
  };
}

/**
 * Get user's API keys
 */
export async function getUserKeys(userId: string): Promise<ApiKeyPublic[]> {
  const keys = await findApiKeysByUser(userId);
  return keys.map(toPublicApiKey);
}

/**
 * Get a specific key by ID
 */
export async function getKeyById(
  keyId: string,
  userId: string
): Promise<ApiKeyPublic | null> {
  const key = await findApiKeyById(keyId);
  if (!key || key.user_id !== userId) {
    return null;
  }
  return toPublicApiKey(key);
}

/**
 * Update an API key
 */
export async function updateKey(
  keyId: string,
  userId: string,
  updates: {
    name?: string;
    scopes?: string[];
    rateLimit?: number;
    expiresAt?: Date | null;
  }
): Promise<ApiKeyPublic | null> {
  const key = await findApiKeyById(keyId);
  if (!key || key.user_id !== userId) {
    return null;
  }
  
  const updateData: any = {};
  
  if (updates.name !== undefined) {
    updateData.name = updates.name;
  }
  
  if (updates.scopes !== undefined) {
    updateData.scopes = validateScopes(updates.scopes);
  }
  
  if (updates.rateLimit !== undefined) {
    updateData.rate_limit = updates.rateLimit;
  }
  
  if (updates.expiresAt !== undefined) {
    updateData.expires_at = updates.expiresAt;
  }
  
  const updated = await updateApiKey(keyId, updateData);
  if (!updated) return null;
  
  logger.info('API key updated', { userId, keyId });
  
  return toPublicApiKey(updated);
}

/**
 * Revoke (delete) an API key
 */
export async function revokeKey(keyId: string, userId: string): Promise<boolean> {
  const key = await findApiKeyById(keyId);
  if (!key || key.user_id !== userId) {
    return false;
  }
  
  const deleted = await deleteApiKey(keyId);
  
  if (deleted) {
    logger.info('API key revoked', { userId, keyId });
  }
  
  return deleted;
}

/**
 * Validate an API key and return key info
 */
export async function validateKey(secretKey: string): Promise<{
  keyId: string;
  userId: string;
  scopes: string[];
  rateLimit: number;
} | null> {
  const hash = hashApiKey(secretKey);
  const key = await findApiKeyByHash(hash);
  
  if (!key) {
    return null;
  }
  
  // Check if expired
  if (key.expires_at && new Date(key.expires_at) < new Date()) {
    return null;
  }
  
  // Check if active
  if (!key.is_active) {
    return null;
  }
  
  return {
    keyId: key.id,
    userId: key.user_id,
    scopes: JSON.parse(key.scopes),
    rateLimit: key.rate_limit,
  };
}

/**
 * Check if key has required scope
 */
export function hasScope(keyScopes: string[], requiredScope: string): boolean {
  // Wildcard scope grants all permissions
  if (keyScopes.includes('*')) {
    return true;
  }
  
  // Direct match
  if (keyScopes.includes(requiredScope)) {
    return true;
  }
  
  // Check for category wildcard (e.g., 'video:*' for 'video:read')
  const [category] = requiredScope.split(':');
  if (keyScopes.includes(`${category}:*`)) {
    return true;
  }
  
  // Check for write includes read
  if (requiredScope.endsWith(':read')) {
    const writeScope = requiredScope.replace(':read', ':write');
    if (keyScopes.includes(writeScope)) {
      return true;
    }
  }
  
  return false;
}

/**
 * Validate and filter scopes
 */
function validateScopes(scopes: string[]): string[] {
  if (!scopes || scopes.length === 0) {
    throw new Error('At least one scope is required');
  }
  
  const validated = scopes.filter(scope => VALID_SCOPES.includes(scope as ApiKeyScope));
  
  if (validated.length === 0) {
    throw new Error('No valid scopes provided');
  }
  
  // If wildcard is included, only keep wildcard
  if (validated.includes('*')) {
    return ['*'];
  }
  
  return [...new Set(validated)]; // Remove duplicates
}

/**
 * Rotate an API key (create new, invalidate old)
 */
export async function rotateKey(
  keyId: string,
  userId: string
): Promise<CreateKeyResult | null> {
  const oldKey = await findApiKeyById(keyId);
  if (!oldKey || oldKey.user_id !== userId) {
    return null;
  }
  
  // Create new key with same settings
  const result = await createKey(userId, `${oldKey.name} (rotated)`, JSON.parse(oldKey.scopes), {
    rateLimit: oldKey.rate_limit,
    expiresAt: oldKey.expires_at || undefined,
  });
  
  // Deactivate old key
  await updateApiKey(keyId, { is_active: false });
  
  logger.info('API key rotated', { userId, oldKeyId: keyId, newKeyId: result.key.id });
  
  return result;
}

