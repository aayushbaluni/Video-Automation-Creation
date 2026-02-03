/**
 * Session Repository - Database operations for user sessions
 */

import { query } from '../db/index.js';
import { nanoid } from 'nanoid';

export interface Session {
  id: string;
  user_id: string;
  refresh_token_hash: string;
  user_agent: string | null;
  ip_address: string | null;
  expires_at: Date;
  created_at: Date;
  is_active: boolean;
}

export interface CreateSessionData {
  user_id: string;
  refresh_token_hash: string;
  user_agent?: string;
  ip_address?: string;
  expires_at: Date;
}

/**
 * Create a new session
 */
export async function createSession(data: CreateSessionData): Promise<Session> {
  const id = `sess_${nanoid(16)}`;
  
  const result = await query<Session>(
    `INSERT INTO sessions (id, user_id, refresh_token_hash, user_agent, ip_address, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      id,
      data.user_id,
      data.refresh_token_hash,
      data.user_agent || null,
      data.ip_address || null,
      data.expires_at,
    ]
  );
  
  return result.rows[0]!;
}

/**
 * Find session by ID
 */
export async function findSessionById(id: string): Promise<Session | null> {
  const result = await query<Session>(
    `SELECT * FROM sessions WHERE id = $1 AND is_active = TRUE AND expires_at > NOW()`,
    [id]
  );
  return result.rows[0] || null;
}

/**
 * Find session by refresh token hash
 */
export async function findSessionByTokenHash(hash: string): Promise<Session | null> {
  const result = await query<Session>(
    `SELECT * FROM sessions 
     WHERE refresh_token_hash = $1 
     AND is_active = TRUE 
     AND expires_at > NOW()`,
    [hash]
  );
  return result.rows[0] || null;
}

/**
 * Find active sessions for a user
 */
export async function findUserSessions(userId: string): Promise<Session[]> {
  const result = await query<Session>(
    `SELECT * FROM sessions 
     WHERE user_id = $1 
     AND is_active = TRUE 
     AND expires_at > NOW()
     ORDER BY created_at DESC`,
    [userId]
  );
  return result.rows;
}

/**
 * Invalidate a session
 */
export async function invalidateSession(id: string): Promise<boolean> {
  const result = await query(
    'UPDATE sessions SET is_active = FALSE WHERE id = $1',
    [id]
  );
  return (result.rowCount ?? 0) > 0;
}

/**
 * Invalidate all sessions for a user
 */
export async function invalidateUserSessions(userId: string): Promise<number> {
  const result = await query(
    'UPDATE sessions SET is_active = FALSE WHERE user_id = $1',
    [userId]
  );
  return result.rowCount ?? 0;
}

/**
 * Invalidate session by refresh token hash
 */
export async function invalidateSessionByToken(hash: string): Promise<boolean> {
  const result = await query(
    'UPDATE sessions SET is_active = FALSE WHERE refresh_token_hash = $1',
    [hash]
  );
  return (result.rowCount ?? 0) > 0;
}

/**
 * Clean up expired sessions
 */
export async function cleanupExpiredSessions(): Promise<number> {
  const result = await query(
    'DELETE FROM sessions WHERE expires_at < NOW() OR is_active = FALSE'
  );
  return result.rowCount ?? 0;
}

/**
 * Count active sessions for a user
 */
export async function countUserSessions(userId: string): Promise<number> {
  const result = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM sessions 
     WHERE user_id = $1 AND is_active = TRUE AND expires_at > NOW()`,
    [userId]
  );
  return parseInt(result.rows[0]?.count || '0', 10);
}

