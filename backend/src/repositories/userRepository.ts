/**
 * User Repository - Database operations for users
 */

import { query, transaction } from '../db/index.js';
import { nanoid } from 'nanoid';

export interface User {
  id: string;
  email: string;
  password_hash: string;
  name: string | null;
  role: 'user' | 'admin' | 'superadmin';
  email_verified: boolean;
  email_verify_token: string | null;
  password_reset_token: string | null;
  password_reset_expires: Date | null;
  created_at: Date;
  updated_at: Date;
  last_login_at: Date | null;
  is_active: boolean;
}

export type UserPublic = Omit<User, 'password_hash' | 'email_verify_token' | 'password_reset_token' | 'password_reset_expires'>;

export interface CreateUserData {
  email: string;
  password_hash: string;
  name?: string;
  role?: 'user' | 'admin' | 'superadmin';
  email_verify_token?: string;
}

export interface UpdateUserData {
  email?: string;
  password_hash?: string;
  name?: string;
  role?: 'user' | 'admin' | 'superadmin';
  email_verified?: boolean;
  email_verify_token?: string | null;
  password_reset_token?: string | null;
  password_reset_expires?: Date | null;
  last_login_at?: Date;
  is_active?: boolean;
}

/**
 * Create a new user
 */
export async function createUser(data: CreateUserData): Promise<User> {
  const id = `user_${nanoid(16)}`;
  
  const result = await query<User>(
    `INSERT INTO users (id, email, password_hash, name, role, email_verify_token)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [id, data.email, data.password_hash, data.name || null, data.role || 'user', data.email_verify_token || null]
  );
  
  return result.rows[0]!;
}

/**
 * Find user by ID
 */
export async function findUserById(id: string): Promise<User | null> {
  const result = await query<User>('SELECT * FROM users WHERE id = $1', [id]);
  return result.rows[0] || null;
}

/**
 * Find user by email
 */
export async function findUserByEmail(email: string): Promise<User | null> {
  const result = await query<User>('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
  return result.rows[0] || null;
}

/**
 * Find user by verification token
 */
export async function findUserByVerifyToken(token: string): Promise<User | null> {
  const result = await query<User>('SELECT * FROM users WHERE email_verify_token = $1', [token]);
  return result.rows[0] || null;
}

/**
 * Find user by password reset token
 */
export async function findUserByResetToken(token: string): Promise<User | null> {
  const result = await query<User>(
    `SELECT * FROM users 
     WHERE password_reset_token = $1 
     AND password_reset_expires > NOW()`,
    [token]
  );
  return result.rows[0] || null;
}

/**
 * Update user
 */
export async function updateUser(id: string, data: UpdateUserData): Promise<User | null> {
  const fields: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;
  
  const allowedFields = [
    'email', 'password_hash', 'name', 'role', 
    'email_verified', 'email_verify_token', 
    'password_reset_token', 'password_reset_expires', 
    'last_login_at', 'is_active'
  ];
  
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && allowedFields.includes(key)) {
      fields.push(`${key} = $${paramIndex}`);
      values.push(value);
      paramIndex++;
    }
  }
  
  if (fields.length === 0) return findUserById(id);
  
  fields.push(`updated_at = NOW()`);
  values.push(id);
  
  const result = await query<User>(
    `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
    values
  );
  
  return result.rows[0] || null;
}

/**
 * Delete user
 */
export async function deleteUser(id: string): Promise<boolean> {
  const result = await query('DELETE FROM users WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}

/**
 * List users with pagination
 */
export async function listUsers(params: {
  offset?: number;
  limit?: number;
  role?: string;
  isActive?: boolean;
}): Promise<{ users: User[]; total: number }> {
  const { offset = 0, limit = 50, role, isActive } = params;
  
  const conditions: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;
  
  if (role) {
    conditions.push(`role = $${paramIndex}`);
    values.push(role);
    paramIndex++;
  }
  
  if (isActive !== undefined) {
    conditions.push(`is_active = $${paramIndex}`);
    values.push(isActive);
    paramIndex++;
  }
  
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  
  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM users ${whereClause}`,
    values
  );
  
  values.push(limit, offset);
  const result = await query<User>(
    `SELECT * FROM users ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    values
  );
  
  return {
    users: result.rows,
    total: parseInt(countResult.rows[0]?.count || '0', 10),
  };
}

/**
 * Update last login time
 */
export async function updateLastLogin(id: string): Promise<void> {
  await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [id]);
}

/**
 * Convert User to public representation
 */
export function toPublicUser(user: User): UserPublic {
  const { password_hash, email_verify_token, password_reset_token, password_reset_expires, ...publicUser } = user;
  return publicUser;
}

