/**
 * Authentication Service
 */

import {
  createUser,
  findUserByEmail,
  findUserById,
  findUserByVerifyToken,
  findUserByResetToken,
  updateUser,
  updateLastLogin,
  User,
  toPublicUser,
  UserPublic,
} from '../repositories/userRepository.js';
import {
  createSession,
  findSessionById,
  findSessionByTokenHash,
  invalidateSession,
  invalidateUserSessions,
} from '../repositories/sessionRepository.js';
import {
  hashPassword,
  comparePassword,
  generateToken,
  hashApiKey,
} from '../utils/crypto.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  getTokenExpiry,
} from '../utils/jwt.js';
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
} from '../utils/email.js';
import { logger } from '../utils/logger.js';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface RegisterResult {
  user: UserPublic;
  tokens: AuthTokens;
  message: string;
}

export interface LoginResult {
  user: UserPublic;
  tokens: AuthTokens;
}

/**
 * Register a new user
 */
export async function register(
  email: string,
  password: string,
  name?: string,
  options: { userAgent?: string; ipAddress?: string } = {}
): Promise<RegisterResult> {
  // Check if email already exists
  const existing = await findUserByEmail(email);
  if (existing) {
    throw new Error('Email already registered');
  }
  
  // Validate password
  if (password.length < 8) {
    throw new Error('Password must be at least 8 characters');
  }
  
  // Hash password and generate verification token
  const passwordHash = await hashPassword(password);
  const verifyToken = generateToken(32);
  
  // Create user
  const user = await createUser({
    email: email.toLowerCase(),
    password_hash: passwordHash,
    name,
    email_verify_token: verifyToken,
  });
  
  logger.info('User registered', { userId: user.id, email: user.email });
  
  // Send verification email (async, don't await)
  sendVerificationEmail(user.email, verifyToken).catch(err => {
    logger.error('Failed to send verification email', { userId: user.id, error: err });
  });
  
  // Create session and tokens
  const tokens = await createAuthTokens(user, options);
  
  return {
    user: toPublicUser(user),
    tokens,
    message: 'Registration successful. Please check your email to verify your account.',
  };
}

/**
 * Login user
 */
export async function login(
  email: string,
  password: string,
  options: { userAgent?: string; ipAddress?: string } = {}
): Promise<LoginResult> {
  // Find user
  const user = await findUserByEmail(email);
  if (!user) {
    throw new Error('Invalid email or password');
  }
  
  // Check if active
  if (!user.is_active) {
    throw new Error('Account is disabled');
  }
  
  // Verify password
  const valid = await comparePassword(password, user.password_hash);
  if (!valid) {
    throw new Error('Invalid email or password');
  }
  
  // Update last login
  await updateLastLogin(user.id);
  
  logger.info('User logged in', { userId: user.id, email: user.email });
  
  // Create session and tokens
  const tokens = await createAuthTokens(user, options);
  
  return {
    user: toPublicUser(user),
    tokens,
  };
}

/**
 * Refresh access token
 */
export async function refreshTokens(
  refreshToken: string,
  options: { userAgent?: string; ipAddress?: string } = {}
): Promise<AuthTokens> {
  try {
    // Verify refresh token
    const payload = verifyRefreshToken(refreshToken);
    
    // Find session
    const tokenHash = hashApiKey(refreshToken);
    const session = await findSessionByTokenHash(tokenHash);
    
    if (!session || session.id !== payload.sessionId) {
      throw new Error('Invalid session');
    }
    
    // Get user
    const user = await findUserById(payload.userId);
    if (!user || !user.is_active) {
      throw new Error('User not found or disabled');
    }
    
    // Invalidate old session and create new one
    await invalidateSession(session.id);
    
    return createAuthTokens(user, options);
  } catch (error) {
    logger.warn('Token refresh failed', { error });
    throw new Error('Invalid or expired refresh token');
  }
}

/**
 * Logout user (invalidate session)
 */
export async function logout(refreshToken: string): Promise<void> {
  try {
    const tokenHash = hashApiKey(refreshToken);
    await invalidateSession(tokenHash);
    logger.info('User logged out');
  } catch (error) {
    // Ignore errors during logout
  }
}

/**
 * Logout from all sessions
 */
export async function logoutAll(userId: string): Promise<void> {
  await invalidateUserSessions(userId);
  logger.info('User logged out from all sessions', { userId });
}

/**
 * Verify email
 */
export async function verifyEmail(token: string): Promise<UserPublic> {
  const user = await findUserByVerifyToken(token);
  if (!user) {
    throw new Error('Invalid or expired verification token');
  }
  
  const updated = await updateUser(user.id, {
    email_verified: true,
    email_verify_token: null,
  });
  
  logger.info('Email verified', { userId: user.id });
  
  // Send welcome email
  sendWelcomeEmail(user.email, user.name || '').catch(err => {
    logger.error('Failed to send welcome email', { userId: user.id, error: err });
  });
  
  return toPublicUser(updated!);
}

/**
 * Resend verification email
 */
export async function resendVerification(email: string): Promise<void> {
  const user = await findUserByEmail(email);
  if (!user) {
    // Don't reveal if email exists
    return;
  }
  
  if (user.email_verified) {
    throw new Error('Email already verified');
  }
  
  // Generate new token
  const verifyToken = generateToken(32);
  await updateUser(user.id, { email_verify_token: verifyToken });
  
  await sendVerificationEmail(user.email, verifyToken);
  logger.info('Verification email resent', { userId: user.id });
}

/**
 * Request password reset
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const user = await findUserByEmail(email);
  if (!user) {
    // Don't reveal if email exists
    return;
  }
  
  // Generate reset token (expires in 1 hour)
  const resetToken = generateToken(32);
  const resetExpires = new Date(Date.now() + 60 * 60 * 1000);
  
  await updateUser(user.id, {
    password_reset_token: resetToken,
    password_reset_expires: resetExpires,
  });
  
  await sendPasswordResetEmail(user.email, resetToken);
  logger.info('Password reset requested', { userId: user.id });
}

/**
 * Reset password with token
 */
export async function resetPassword(token: string, newPassword: string): Promise<void> {
  const user = await findUserByResetToken(token);
  if (!user) {
    throw new Error('Invalid or expired reset token');
  }
  
  if (newPassword.length < 8) {
    throw new Error('Password must be at least 8 characters');
  }
  
  const passwordHash = await hashPassword(newPassword);
  
  await updateUser(user.id, {
    password_hash: passwordHash,
    password_reset_token: null,
    password_reset_expires: null,
  });
  
  // Invalidate all sessions for security
  await invalidateUserSessions(user.id);
  
  logger.info('Password reset', { userId: user.id });
}

/**
 * Change password (authenticated)
 */
export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const user = await findUserById(userId);
  if (!user) {
    throw new Error('User not found');
  }
  
  const valid = await comparePassword(currentPassword, user.password_hash);
  if (!valid) {
    throw new Error('Current password is incorrect');
  }
  
  if (newPassword.length < 8) {
    throw new Error('New password must be at least 8 characters');
  }
  
  const passwordHash = await hashPassword(newPassword);
  await updateUser(userId, { password_hash: passwordHash });
  
  logger.info('Password changed', { userId });
}

/**
 * Validate access token
 */
export function validateAccessToken(token: string): {
  userId: string;
  email: string;
  role: string;
} {
  const payload = verifyAccessToken(token);
  return {
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
  };
}

/**
 * Helper: Create auth tokens and session
 * Fixed: No longer creates orphaned sessions
 */
async function createAuthTokens(
  user: User,
  options: { userAgent?: string; ipAddress?: string }
): Promise<AuthTokens> {
  const { refreshTokenExpiry } = getTokenExpiry();
  
  // Generate a unique session ID first
  const sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
  
  // Generate refresh token with the session ID
  const refreshToken = generateRefreshToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    sessionId,
  });
  
  // Create session with the hashed refresh token
  await createSession({
    user_id: user.id,
    refresh_token_hash: hashApiKey(refreshToken),
    user_agent: options.userAgent,
    ip_address: options.ipAddress,
    expires_at: refreshTokenExpiry,
  });
  
  // Generate access token
  const accessToken = generateAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });
  
  return {
    accessToken,
    refreshToken,
    expiresIn: 900, // 15 minutes in seconds
  };
}

