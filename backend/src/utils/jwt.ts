/**
 * JWT Token Utilities
 */

import jwt from 'jsonwebtoken';

const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  type: 'access' | 'refresh';
}

interface AccessTokenPayload extends TokenPayload {
  type: 'access';
}

interface RefreshTokenPayload extends TokenPayload {
  type: 'refresh';
  sessionId: string;
}

/**
 * Get JWT secret from environment
 */
function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is required');
  }
  return secret;
}

/**
 * Generate access token (short-lived)
 */
export function generateAccessToken(payload: {
  userId: string;
  email: string;
  role: string;
}): string {
  const tokenPayload: AccessTokenPayload = {
    ...payload,
    type: 'access',
  };
  
  return jwt.sign(tokenPayload, getJwtSecret(), {
    expiresIn: ACCESS_TOKEN_EXPIRY,
    issuer: 'video-automation',
  });
}

/**
 * Generate refresh token (long-lived)
 */
export function generateRefreshToken(payload: {
  userId: string;
  email: string;
  role: string;
  sessionId: string;
}): string {
  const tokenPayload: RefreshTokenPayload = {
    ...payload,
    type: 'refresh',
  };
  
  return jwt.sign(tokenPayload, getJwtSecret(), {
    expiresIn: REFRESH_TOKEN_EXPIRY,
    issuer: 'video-automation',
  });
}

/**
 * Verify and decode access token
 */
export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, getJwtSecret(), {
    issuer: 'video-automation',
  }) as AccessTokenPayload;
  
  if (decoded.type !== 'access') {
    throw new Error('Invalid token type');
  }
  
  return decoded;
}

/**
 * Verify and decode refresh token
 */
export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const decoded = jwt.verify(token, getJwtSecret(), {
    issuer: 'video-automation',
  }) as RefreshTokenPayload;
  
  if (decoded.type !== 'refresh') {
    throw new Error('Invalid token type');
  }
  
  return decoded;
}

/**
 * Decode token without verification (for debugging)
 */
export function decodeToken(token: string): TokenPayload | null {
  try {
    return jwt.decode(token) as TokenPayload;
  } catch {
    return null;
  }
}

/**
 * Get token expiry dates
 */
export function getTokenExpiry(): {
  accessTokenExpiry: Date;
  refreshTokenExpiry: Date;
} {
  const now = Date.now();
  return {
    accessTokenExpiry: new Date(now + 15 * 60 * 1000), // 15 minutes
    refreshTokenExpiry: new Date(now + 7 * 24 * 60 * 60 * 1000), // 7 days
  };
}

