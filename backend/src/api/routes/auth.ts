/**
 * Authentication Routes
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import * as authService from '../../services/authService.js';
import { sessionAuth } from '../middleware/sessionAuth.js';
import { loginRateLimiter, registrationRateLimiter, passwordResetRateLimiter } from '../middleware/rateLimit.js';
import { logger } from '../../utils/logger.js';

const router = Router();

// Validation schemas
const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

const emailSchema = z.object({
  email: z.string().email('Invalid email address'),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

/**
 * POST /auth/register - Register new user
 * Rate limited: 3 registrations per hour per IP
 */
router.post('/register', registrationRateLimiter, async (req: Request, res: Response): Promise<void> => {
  try {
    const data = registerSchema.parse(req.body);
    
    const result = await authService.register(
      data.email,
      data.password,
      data.name,
      {
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip,
      }
    );
    
    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    logger.warn('Registration failed', { error: error.message });
    
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid registration data',
          details: error.errors,
        },
      });
      return;
    }
    
    res.status(400).json({
      success: false,
      error: {
        code: 'REGISTRATION_FAILED',
        message: error.message || 'Registration failed',
      },
    });
  }
});

/**
 * POST /auth/login - Login user
 * Rate limited: 5 attempts per 15 minutes per IP+email
 */
router.post('/login', loginRateLimiter, async (req: Request, res: Response): Promise<void> => {
  try {
    const data = loginSchema.parse(req.body);
    
    const result = await authService.login(
      data.email,
      data.password,
      {
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip,
      }
    );
    
    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    logger.warn('Login failed', { error: error.message });
    
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid login data',
          details: error.errors,
        },
      });
      return;
    }
    
    res.status(401).json({
      success: false,
      error: {
        code: 'AUTH_FAILED',
        message: error.message || 'Login failed',
      },
    });
  }
});

/**
 * POST /auth/refresh - Refresh access token
 */
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const data = refreshSchema.parse(req.body);
    
    const tokens = await authService.refreshTokens(
      data.refreshToken,
      {
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip,
      }
    );
    
    res.json({
      success: true,
      data: tokens,
    });
  } catch (error: any) {
    logger.warn('Token refresh failed', { error: error.message });
    
    res.status(401).json({
      success: false,
      error: {
        code: 'REFRESH_FAILED',
        message: error.message || 'Token refresh failed',
      },
    });
  }
});

/**
 * POST /auth/logout - Logout user
 */
router.post('/logout', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    
    if (refreshToken) {
      await authService.logout(refreshToken);
    }
    
    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    // Always return success for logout
    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  }
});

/**
 * POST /auth/logout-all - Logout from all sessions
 */
router.post('/logout-all', sessionAuth(), async (req: Request, res: Response) => {
  try {
    await authService.logoutAll(req.userId!);
    
    res.json({
      success: true,
      message: 'Logged out from all sessions',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: {
        code: 'LOGOUT_FAILED',
        message: error.message || 'Logout failed',
      },
    });
  }
});

/**
 * GET /auth/verify-email - Verify email with token
 */
router.get('/verify-email', async (req: Request, res: Response) => {
  const appUrl = process.env.APP_URL || 'http://localhost:3000';
  const redirectUrl = process.env.EMAIL_VERIFY_REDIRECT;
  
  try {
    const token = req.query.token as string;
    
    if (!token) {
      // No token provided - show error page
      if (redirectUrl) {
        return res.redirect(`${redirectUrl}?error=missing_token`);
      }
      return res.status(400).send(getVerificationPage('error', {
        title: 'Missing Token',
        message: 'No verification token was provided.',
        showResend: false,
      }));
    }
    
    const user = await authService.verifyEmail(token);
    
    // Redirect to frontend success page if configured
    if (redirectUrl) {
      return res.redirect(`${redirectUrl}?verified=true`);
    }
    
    // Show success page
    res.send(getVerificationPage('success', {
      title: 'Email Verified!',
      message: `Your email has been verified successfully. You can now use all features.`,
      email: user.email,
      appUrl,
    }));
  } catch (error: any) {
    logger.warn('Email verification failed', { error: error.message });
    
    if (redirectUrl) {
      return res.redirect(`${redirectUrl}?error=${encodeURIComponent(error.message)}`);
    }
    
    // Show error page with resend option
    res.status(400).send(getVerificationPage('error', {
      title: 'Verification Failed',
      message: error.message || 'This verification link is invalid or has expired.',
      showResend: true,
      appUrl,
    }));
  }
});

/**
 * Generate verification result HTML page
 */
function getVerificationPage(
  type: 'success' | 'error',
  options: {
    title: string;
    message: string;
    email?: string;
    showResend?: boolean;
    appUrl?: string;
  }
): string {
  const isSuccess = type === 'success';
  const appUrl = options.appUrl || 'http://localhost:3000';
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${options.title} - Video Automation</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .container {
      background: rgba(255, 255, 255, 0.95);
      border-radius: 16px;
      padding: 40px;
      max-width: 480px;
      width: 100%;
      text-align: center;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }
    .icon {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 24px;
      font-size: 40px;
    }
    .icon.success {
      background: linear-gradient(135deg, #10b981, #059669);
      color: white;
    }
    .icon.error {
      background: linear-gradient(135deg, #ef4444, #dc2626);
      color: white;
    }
    h1 {
      font-size: 28px;
      margin-bottom: 12px;
      color: ${isSuccess ? '#059669' : '#dc2626'};
    }
    p {
      color: #4b5563;
      font-size: 16px;
      line-height: 1.6;
      margin-bottom: 24px;
    }
    .email {
      background: #f3f4f6;
      padding: 8px 16px;
      border-radius: 8px;
      font-weight: 600;
      color: #1f2937;
      display: inline-block;
      margin-bottom: 24px;
    }
    .btn {
      display: inline-block;
      padding: 14px 32px;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
      font-size: 16px;
      transition: transform 0.2s, box-shadow 0.2s;
      margin: 8px;
    }
    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    .btn-primary {
      background: linear-gradient(135deg, #0d9488, #0f766e);
      color: white;
    }
    .btn-secondary {
      background: #f3f4f6;
      color: #4b5563;
    }
    .resend-section {
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid #e5e7eb;
    }
    .resend-section p {
      font-size: 14px;
      margin-bottom: 16px;
    }
    .logo {
      font-size: 24px;
      font-weight: 700;
      color: #1f2937;
      margin-bottom: 8px;
    }
    .logo span {
      background: linear-gradient(135deg, #0d9488, #0f766e);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">🎬 <span>Video Automation</span></div>
    <div class="icon ${type}">${isSuccess ? '✓' : '✕'}</div>
    <h1>${options.title}</h1>
    <p>${options.message}</p>
    ${options.email ? `<div class="email">${options.email}</div>` : ''}
    
    ${isSuccess ? `
      <a href="${appUrl}/dashboard" class="btn btn-primary">Go to Dashboard</a>
      <a href="${appUrl}/login" class="btn btn-secondary">Login</a>
    ` : ''}
    
    ${options.showResend ? `
      <div class="resend-section">
        <p>Need a new verification link?</p>
        <a href="${appUrl}/resend-verification" class="btn btn-primary">Resend Verification Email</a>
        <br><br>
        <a href="${appUrl}/login" class="btn btn-secondary">Back to Login</a>
      </div>
    ` : ''}
  </div>
</body>
</html>
  `.trim();
}

/**
 * POST /auth/resend-verification - Resend verification email
 */
router.post('/resend-verification', async (req: Request, res: Response): Promise<void> => {
  try {
    const data = emailSchema.parse(req.body);
    
    await authService.resendVerification(data.email);
    
    // Always return success to prevent email enumeration
    res.json({
      success: true,
      message: 'If the email exists and is not verified, a new verification email has been sent',
    });
  } catch (error: any) {
    if (error.message === 'Email already verified') {
      res.status(400).json({
        success: false,
        error: {
          code: 'ALREADY_VERIFIED',
          message: error.message,
        },
      });
      return;
    }
    
    res.json({
      success: true,
      message: 'If the email exists and is not verified, a new verification email has been sent',
    });
  }
});

/**
 * POST /auth/forgot-password - Request password reset
 * Rate limited: 3 requests per hour per IP+email
 */
router.post('/forgot-password', passwordResetRateLimiter, async (req: Request, res: Response) => {
  try {
    const data = emailSchema.parse(req.body);
    
    await authService.requestPasswordReset(data.email);
    
    // Always return success to prevent email enumeration
    res.json({
      success: true,
      message: 'If the email exists, a password reset link has been sent',
    });
  } catch (error) {
    res.json({
      success: true,
      message: 'If the email exists, a password reset link has been sent',
    });
  }
});

/**
 * POST /auth/reset-password - Reset password with token
 */
router.post('/reset-password', async (req: Request, res: Response): Promise<void> => {
  try {
    const data = resetPasswordSchema.parse(req.body);
    
    await authService.resetPassword(data.token, data.password);
    
    res.json({
      success: true,
      message: 'Password reset successfully',
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid data provided',
          details: error.errors,
        },
      });
      return;
    }
    
    res.status(400).json({
      success: false,
      error: {
        code: 'RESET_FAILED',
        message: error.message || 'Password reset failed',
      },
    });
  }
});

/**
 * POST /auth/change-password - Change password (authenticated)
 */
router.post('/change-password', sessionAuth(), async (req: Request, res: Response): Promise<void> => {
  try {
    const data = changePasswordSchema.parse(req.body);
    
    await authService.changePassword(
      req.userId!,
      data.currentPassword,
      data.newPassword
    );
    
    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid data provided',
          details: error.errors,
        },
      });
      return;
    }
    
    res.status(400).json({
      success: false,
      error: {
        code: 'CHANGE_FAILED',
        message: error.message || 'Password change failed',
      },
    });
  }
});

/**
 * GET /auth/me - Get current user
 */
router.get('/me', sessionAuth(), async (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      user: req.user,
    },
  });
});

export { router as authRouter };

