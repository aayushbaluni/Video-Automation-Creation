/**
 * API Key Repository - Database operations for API keys
 */

import { query } from '../db/index.js';
import { nanoid } from 'nanoid';

export interface ApiKey {
  id: string;
  user_id: string;
  key_hash: string;
  key_prefix: string;
  name: string;
  scopes: string; // JSON array stored as string
  rate_limit: number;
  expires_at: Date | null;
  last_used_at: Date | null;
  created_at: Date;
  is_active: boolean;
}

export interface ApiKeyPublic {
  id: string;
  user_id: string;
  key_prefix: string;
  name: string;
  scopes: string[];
  rate_limit: number;
  expires_at: Date | null;
  last_used_at: Date | null;
  created_at: Date;
  is_active: boolean;
}

export interface CreateApiKeyData {
  user_id: string;
  key_hash: string;
  key_prefix: string;
  name: string;
  scopes: string[];
  rate_limit?: number;
  expires_at?: Date | null;
}

export interface UpdateApiKeyData {
  name?: string;
  scopes?: string[];
  rate_limit?: number;
  expires_at?: Date | null;
  is_active?: boolean;
}

/**
 * Create a new API key
 */
export async function createApiKey(data: CreateApiKeyData): Promise<ApiKey> {
  const id = `key_${nanoid(16)}`;
  
  const result = await query<ApiKey>(
    `INSERT INTO api_keys (id, user_id, key_hash, key_prefix, name, scopes, rate_limit, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      id,
      data.user_id,
      data.key_hash,
      data.key_prefix,
      data.name,
      JSON.stringify(data.scopes),
      data.rate_limit || 100,
      data.expires_at || null,
    ]
  );
  
  return result.rows[0]!;
}

/**
 * Find API key by hash
 */
export async function findApiKeyByHash(hash: string): Promise<ApiKey | null> {
  const result = await query<ApiKey>(
    `SELECT * FROM api_keys WHERE key_hash = $1 AND is_active = TRUE`,
    [hash]
  );
  return result.rows[0] || null;
}

/**
 * Find API key by ID
 */
export async function findApiKeyById(id: string): Promise<ApiKey | null> {
  const result = await query<ApiKey>('SELECT * FROM api_keys WHERE id = $1', [id]);
  return result.rows[0] || null;
}

/**
 * Find API keys by user
 */
export async function findApiKeysByUser(userId: string): Promise<ApiKey[]> {
  const result = await query<ApiKey>(
    'SELECT * FROM api_keys WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows;
}

/**
 * Update API key
 */
export async function updateApiKey(id: string, data: UpdateApiKeyData): Promise<ApiKey | null> {
  const fields: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;
  
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      if (key === 'scopes') {
        fields.push(`${key} = $${paramIndex}`);
        values.push(JSON.stringify(value));
      } else {
        fields.push(`${key} = $${paramIndex}`);
        values.push(value);
      }
      paramIndex++;
    }
  }
  
  if (fields.length === 0) return findApiKeyById(id);
  
  values.push(id);
  
  const result = await query<ApiKey>(
    `UPDATE api_keys SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
    values
  );
  
  return result.rows[0] || null;
}

/**
 * Delete API key
 */
export async function deleteApiKey(id: string): Promise<boolean> {
  const result = await query('DELETE FROM api_keys WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}

/**
 * Update last used timestamp
 */
export async function updateLastUsed(id: string): Promise<void> {
  await query('UPDATE api_keys SET last_used_at = NOW() WHERE id = $1', [id]);
}

/**
 * Revoke all keys for a user
 */
export async function revokeAllUserKeys(userId: string): Promise<number> {
  const result = await query(
    'UPDATE api_keys SET is_active = FALSE WHERE user_id = $1',
    [userId]
  );
  return result.rowCount ?? 0;
}

/**
 * Count active keys for a user
 */
export async function countUserKeys(userId: string): Promise<number> {
  const result = await query<{ count: string }>(
    'SELECT COUNT(*) as count FROM api_keys WHERE user_id = $1 AND is_active = TRUE',
    [userId]
  );
  return parseInt(result.rows[0]?.count ?? '0', 10);
}

/**
 * Convert ApiKey to public representation
 */
export function toPublicApiKey(key: ApiKey): ApiKeyPublic {
  return {
    id: key.id,
    user_id: key.user_id,
    key_prefix: key.key_prefix,
    name: key.name,
    scopes: JSON.parse(key.scopes),
    rate_limit: key.rate_limit,
    expires_at: key.expires_at,
    last_used_at: key.last_used_at,
    created_at: key.created_at,
    is_active: key.is_active,
  };
}

