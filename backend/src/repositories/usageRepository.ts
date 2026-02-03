/**
 * Usage Repository - Database operations for usage tracking
 */

import { query } from '../db/index.js';

export interface UsageLog {
  id: number;
  user_id: string;
  api_key_id: string | null;
  endpoint: string;
  method: string;
  status_code: number | null;
  response_time_ms: number | null;
  cost: number;
  metadata: Record<string, any> | null;
  created_at: Date;
}

export interface CreateUsageLogData {
  user_id: string;
  api_key_id?: string;
  endpoint: string;
  method: string;
  status_code?: number;
  response_time_ms?: number;
  cost?: number;
  metadata?: Record<string, any>;
}

export interface UsageStats {
  total_requests: number;
  total_cost: number;
  avg_response_time: number;
  requests_by_endpoint: Record<string, number>;
  requests_by_day: { date: string; count: number }[];
}

/**
 * Create a usage log entry
 */
export async function createUsageLog(data: CreateUsageLogData): Promise<UsageLog> {
  const result = await query<UsageLog>(
    `INSERT INTO usage_logs (user_id, api_key_id, endpoint, method, status_code, response_time_ms, cost, metadata)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      data.user_id,
      data.api_key_id || null,
      data.endpoint,
      data.method,
      data.status_code || null,
      data.response_time_ms || null,
      data.cost || 0,
      data.metadata ? JSON.stringify(data.metadata) : null,
    ]
  );
  
  return result.rows[0]!;
}

/**
 * Get usage logs for a user
 */
export async function getUserUsageLogs(params: {
  userId: string;
  startDate?: Date;
  endDate?: Date;
  endpoint?: string;
  apiKeyId?: string;
  offset?: number;
  limit?: number;
}): Promise<{ logs: UsageLog[]; total: number }> {
  const { userId, startDate, endDate, endpoint, apiKeyId, offset = 0, limit = 100 } = params;
  
  const conditions: string[] = ['user_id = $1'];
  const values: any[] = [userId];
  let paramIndex = 2;
  
  if (startDate) {
    conditions.push(`created_at >= $${paramIndex}`);
    values.push(startDate);
    paramIndex++;
  }
  
  if (endDate) {
    conditions.push(`created_at <= $${paramIndex}`);
    values.push(endDate);
    paramIndex++;
  }
  
  if (endpoint) {
    conditions.push(`endpoint = $${paramIndex}`);
    values.push(endpoint);
    paramIndex++;
  }
  
  if (apiKeyId) {
    conditions.push(`api_key_id = $${paramIndex}`);
    values.push(apiKeyId);
    paramIndex++;
  }
  
  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  
  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM usage_logs ${whereClause}`,
    values
  );
  
  values.push(limit, offset);
  const result = await query<UsageLog>(
    `SELECT * FROM usage_logs ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    values
  );
  
  return {
    logs: result.rows,
    total: parseInt(countResult.rows[0]?.count || '0', 10),
  };
}

/**
 * Get usage statistics for a user
 */
export async function getUserUsageStats(
  userId: string,
  startDate?: Date,
  endDate?: Date
): Promise<UsageStats> {
  const values: any[] = [userId];
  let paramIndex = 2;
  let dateCondition = '';
  
  if (startDate) {
    dateCondition += ` AND created_at >= $${paramIndex}`;
    values.push(startDate);
    paramIndex++;
  }
  
  if (endDate) {
    dateCondition += ` AND created_at <= $${paramIndex}`;
    values.push(endDate);
    paramIndex++;
  }
  
  // Total stats
  const totalResult = await query<{
    total_requests: string;
    total_cost: string;
    avg_response_time: string;
  }>(
    `SELECT 
       COUNT(*) as total_requests,
       COALESCE(SUM(cost), 0) as total_cost,
       COALESCE(AVG(response_time_ms), 0) as avg_response_time
     FROM usage_logs 
     WHERE user_id = $1 ${dateCondition}`,
    values
  );
  
  // Requests by endpoint
  const endpointResult = await query<{ endpoint: string; count: string }>(
    `SELECT endpoint, COUNT(*) as count 
     FROM usage_logs 
     WHERE user_id = $1 ${dateCondition}
     GROUP BY endpoint 
     ORDER BY count DESC`,
    values
  );
  
  // Requests by day (last 30 days)
  const dayResult = await query<{ date: string; count: string }>(
    `SELECT DATE(created_at) as date, COUNT(*) as count 
     FROM usage_logs 
     WHERE user_id = $1 ${dateCondition}
     GROUP BY DATE(created_at) 
     ORDER BY date DESC 
     LIMIT 30`,
    values
  );
  
  const stats = totalResult.rows[0] || { total_requests: '0', total_cost: '0', avg_response_time: '0' };
  
  return {
    total_requests: parseInt(stats.total_requests || '0', 10),
    total_cost: parseFloat(stats.total_cost || '0'),
    avg_response_time: parseFloat(stats.avg_response_time || '0'),
    requests_by_endpoint: Object.fromEntries(
      endpointResult.rows.map(r => [r.endpoint, parseInt(r.count, 10)])
    ),
    requests_by_day: dayResult.rows.map(r => ({
      date: r.date,
      count: parseInt(r.count, 10),
    })),
  };
}

/**
 * Get API key usage stats
 */
export async function getApiKeyUsageStats(apiKeyId: string): Promise<{
  total_requests: number;
  total_cost: number;
  last_used: Date | null;
}> {
  const result = await query<{
    total_requests: string;
    total_cost: string;
    last_used: Date | null;
  }>(
    `SELECT 
       COUNT(*) as total_requests,
       COALESCE(SUM(cost), 0) as total_cost,
       MAX(created_at) as last_used
     FROM usage_logs 
     WHERE api_key_id = $1`,
    [apiKeyId]
  );
  
  const stats = result.rows[0] || { total_requests: '0', total_cost: '0', last_used: null };
  
  return {
    total_requests: parseInt(stats.total_requests || '0', 10),
    total_cost: parseFloat(stats.total_cost || '0'),
    last_used: stats.last_used,
  };
}

/**
 * Get daily usage for rate limiting
 */
export async function getDailyUsageCount(userId: string, apiKeyId?: string): Promise<number> {
  let q = `SELECT COUNT(*) as count FROM usage_logs 
           WHERE user_id = $1 AND created_at >= DATE_TRUNC('day', NOW())`;
  const values: any[] = [userId];
  
  if (apiKeyId) {
    q += ' AND api_key_id = $2';
    values.push(apiKeyId);
  }
  
  const result = await query<{ count: string }>(q, values);
  return parseInt(result.rows[0]?.count || '0', 10);
}

