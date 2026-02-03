/**
 * Cryptographic Utilities
 */

import bcrypt from 'bcrypt';
import crypto from 'crypto';

const SALT_ROUNDS = 12;
const API_KEY_LENGTH = 32;
const TOKEN_LENGTH = 48;

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Compare a password with a hash
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Generate a cryptographically secure random token
 */
export function generateToken(length: number = TOKEN_LENGTH): string {
  return crypto.randomBytes(length).toString('base64url');
}

/**
 * Generate an API key with prefix
 * Format: va_live_xxxxxxxxx or va_test_xxxxxxxxx
 */
export function generateApiKey(isTest: boolean = false): {
  key: string;
  prefix: string;
  hash: string;
} {
  const prefix = isTest ? 'va_test_' : 'va_live_';
  const randomPart = crypto.randomBytes(API_KEY_LENGTH).toString('base64url');
  const key = `${prefix}${randomPart}`;
  const hash = hashApiKey(key);
  
  return {
    key,
    prefix: key.substring(0, 16), // First 16 chars as visible prefix
    hash,
  };
}

/**
 * Hash an API key for storage (one-way)
 */
export function hashApiKey(key: string): string {
  return crypto.createHash('sha256').update(key).digest('hex');
}

/**
 * Generate a secure verification code (6 digits)
 */
export function generateVerificationCode(): string {
  return crypto.randomInt(100000, 999999).toString();
}

/**
 * Generate a UUID v4
 */
export function generateUUID(): string {
  return crypto.randomUUID();
}

