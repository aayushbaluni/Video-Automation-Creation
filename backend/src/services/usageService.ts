/**
 * Usage Tracking Service
 */

import {
  createUsageLog,
  getUserUsageLogs,
  getUserUsageStats,
  getApiKeyUsageStats,
  getDailyUsageCount,
  UsageStats,
} from '../repositories/usageRepository.js';
import { updateLastUsed } from '../repositories/apiKeyRepository.js';
import { logger } from '../utils/logger.js';

export interface TrackUsageData {
  userId: string;
  apiKeyId?: string;
  endpoint: string;
  method: string;
  statusCode?: number;
  responseTimeMs?: number;
  cost?: number;
  metadata?: Record<string, any>;
}

/**
 * Track API usage
 */
export async function trackUsage(data: TrackUsageData): Promise<void> {
  try {
    await createUsageLog({
      user_id: data.userId,
      api_key_id: data.apiKeyId,
      endpoint: data.endpoint,
      method: data.method,
      status_code: data.statusCode,
      response_time_ms: data.responseTimeMs,
      cost: data.cost,
      metadata: data.metadata,
    });
    
    // Update API key last used
    if (data.apiKeyId) {
      await updateLastUsed(data.apiKeyId).catch(() => {});
    }
  } catch (error) {
    // Don't fail the request if tracking fails
    logger.error('Failed to track usage', { error, data });
  }
}

/**
 * Get user's usage logs
 */
export async function getUsageLogs(params: {
  userId: string;
  startDate?: Date;
  endDate?: Date;
  endpoint?: string;
  apiKeyId?: string;
  page?: number;
  pageSize?: number;
}): Promise<{
  logs: any[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const page = params.page || 1;
  const pageSize = Math.min(params.pageSize || 50, 100);
  const offset = (page - 1) * pageSize;
  
  const { logs, total } = await getUserUsageLogs({
    userId: params.userId,
    startDate: params.startDate,
    endDate: params.endDate,
    endpoint: params.endpoint,
    apiKeyId: params.apiKeyId,
    offset,
    limit: pageSize,
  });
  
  return {
    logs,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

/**
 * Get user's usage statistics
 */
export async function getStats(
  userId: string,
  period?: 'day' | 'week' | 'month' | 'all'
): Promise<UsageStats> {
  let startDate: Date | undefined;
  
  switch (period) {
    case 'day':
      startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'week':
      startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
      break;
    case 'month':
      startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);
      break;
    default:
      // All time
      break;
  }
  
  return getUserUsageStats(userId, startDate);
}

/**
 * Get usage stats for a specific API key
 */
export async function getKeyStats(apiKeyId: string): Promise<{
  total_requests: number;
  total_cost: number;
  last_used: Date | null;
}> {
  return getApiKeyUsageStats(apiKeyId);
}

/**
 * Check rate limit for a user/key
 */
export async function checkRateLimit(
  userId: string,
  dailyLimit: number,
  apiKeyId?: string
): Promise<{
  allowed: boolean;
  used: number;
  limit: number;
  remaining: number;
}> {
  const used = await getDailyUsageCount(userId, apiKeyId);
  const allowed = used < dailyLimit;
  
  return {
    allowed,
    used,
    limit: dailyLimit,
    remaining: Math.max(0, dailyLimit - used),
  };
}

/**
 * Cost calculator for different operations
 */
export const OPERATION_COSTS = {
  'script:generate': 0.01,
  'audio:generate': 0.02,
  'media:pexels': 0.001,
  'media:image': 0.05,
  'video:generate': 0.10,
  'youtube:upload': 0.0,
} as const;

export function calculateCost(operation: keyof typeof OPERATION_COSTS): number {
  return OPERATION_COSTS[operation] || 0;
}

