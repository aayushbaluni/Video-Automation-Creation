/**
 * Video Repository - Database operations for videos
 */

import { query } from '../db/index.js';
import { nanoid } from 'nanoid';

export interface Video {
  id: string;
  user_id: string;
  api_key_id: string | null;
  job_id: string | null;
  topic: string;
  title: string | null;
  status: 'pending' | 'running' | 'completed' | 'failed';
  video_path: string | null;
  video_url: string | null; // S3 public URL
  s3_key: string | null; // S3 object key
  youtube_id: string | null;
  youtube_url: string | null;
  duration: number | null;
  cost: number | null;
  metadata: Record<string, any> | null;
  created_at: Date;
  completed_at: Date | null;
}

export interface CreateVideoData {
  user_id: string;
  api_key_id?: string;
  job_id?: string;
  topic: string;
  title?: string;
  metadata?: Record<string, any>;
}

export interface UpdateVideoData {
  title?: string;
  status?: 'pending' | 'running' | 'completed' | 'failed';
  video_path?: string;
  video_url?: string; // S3 public URL
  s3_key?: string; // S3 object key
  youtube_id?: string;
  youtube_url?: string;
  duration?: number;
  cost?: number;
  metadata?: Record<string, any>;
  completed_at?: Date;
}

/**
 * Create a new video record
 */
export async function createVideo(data: CreateVideoData): Promise<Video> {
  const id = `vid_${nanoid(16)}`;
  
  const result = await query<Video>(
    `INSERT INTO videos (id, user_id, api_key_id, job_id, topic, title, metadata)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      id,
      data.user_id,
      data.api_key_id || null,
      data.job_id || null,
      data.topic,
      data.title || null,
      data.metadata ? JSON.stringify(data.metadata) : null,
    ]
  );
  
  return result.rows[0]!;
}

/**
 * Find video by ID
 */
export async function findVideoById(id: string): Promise<Video | null> {
  const result = await query<Video>('SELECT * FROM videos WHERE id = $1', [id]);
  return result.rows[0] || null;
}

/**
 * Find video by job ID
 */
export async function findVideoByJobId(jobId: string): Promise<Video | null> {
  const result = await query<Video>('SELECT * FROM videos WHERE job_id = $1', [jobId]);
  return result.rows[0] || null;
}

/**
 * Update video
 */
export async function updateVideo(id: string, data: UpdateVideoData): Promise<Video | null> {
  const fields: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;
  
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      if (key === 'metadata') {
        fields.push(`${key} = $${paramIndex}`);
        values.push(JSON.stringify(value));
      } else {
        fields.push(`${key} = $${paramIndex}`);
        values.push(value);
      }
      paramIndex++;
    }
  }
  
  if (fields.length === 0) return findVideoById(id);
  
  values.push(id);
  
  const result = await query<Video>(
    `UPDATE videos SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
    values
  );
  
  return result.rows[0] || null;
}

/**
 * Delete video
 */
export async function deleteVideo(id: string): Promise<boolean> {
  const result = await query('DELETE FROM videos WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}

/**
 * Get user's videos
 */
export async function getUserVideos(params: {
  userId: string;
  status?: string;
  offset?: number;
  limit?: number;
}): Promise<{ videos: Video[]; total: number }> {
  const { userId, status, offset = 0, limit = 50 } = params;
  
  const conditions: string[] = ['user_id = $1'];
  const values: any[] = [userId];
  let paramIndex = 2;
  
  if (status) {
    conditions.push(`status = $${paramIndex}`);
    values.push(status);
    paramIndex++;
  }
  
  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  
  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM videos ${whereClause}`,
    values
  );
  
  values.push(limit, offset);
  const result = await query<Video>(
    `SELECT * FROM videos ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    values
  );
  
  return {
    videos: result.rows,
    total: parseInt(countResult.rows[0]?.count || '0', 10),
  };
}

/**
 * Get video stats for a user
 */
export async function getUserVideoStats(userId: string): Promise<{
  total: number;
  completed: number;
  failed: number;
  pending: number;
  total_duration: number;
  total_cost: number;
}> {
  const result = await query<{
    total: string;
    completed: string;
    failed: string;
    pending: string;
    total_duration: string;
    total_cost: string;
  }>(
    `SELECT 
       COUNT(*) as total,
       COUNT(*) FILTER (WHERE status = 'completed') as completed,
       COUNT(*) FILTER (WHERE status = 'failed') as failed,
       COUNT(*) FILTER (WHERE status IN ('pending', 'running')) as pending,
       COALESCE(SUM(duration), 0) as total_duration,
       COALESCE(SUM(cost), 0) as total_cost
     FROM videos 
     WHERE user_id = $1`,
    [userId]
  );
  
  const stats = result.rows[0] || { total: '0', completed: '0', failed: '0', pending: '0', total_duration: '0', total_cost: '0' };
  
  return {
    total: parseInt(stats.total || '0', 10),
    completed: parseInt(stats.completed || '0', 10),
    failed: parseInt(stats.failed || '0', 10),
    pending: parseInt(stats.pending || '0', 10),
    total_duration: parseFloat(stats.total_duration || '0'),
    total_cost: parseFloat(stats.total_cost || '0'),
  };
}

