import React from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Database, Clock, DollarSign, TrendingUp } from '@/components/ui/icons';

export default function UsagePage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold font-display tracking-tight">Usage Statistics</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Track API usage, costs, and performance metrics per user and API key. Every request is logged with detailed metadata for comprehensive analytics.
        </p>
      </div>

      {/* Overview */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">How Usage Tracking Works</h2>
        
        <div className="rounded-lg border border-border bg-card p-6 space-y-6">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-semibold mb-2">Automatic Tracking</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Every API request is automatically logged with the following information:
              </p>
              <ul className="text-sm text-muted-foreground space-y-1 ml-4 list-disc">
                <li><strong>User ID:</strong> The authenticated user making the request</li>
                <li><strong>API Key ID:</strong> The API key used (if applicable, null for session auth)</li>
                <li><strong>Endpoint:</strong> The API endpoint path (e.g., <code className="font-mono text-xs">/api/v1/pipeline/generate</code>)</li>
                <li><strong>Method:</strong> HTTP method (GET, POST, etc.)</li>
                <li><strong>Status Code:</strong> HTTP response status code</li>
                <li><strong>Response Time:</strong> Request processing time in milliseconds</li>
                <li><strong>Cost:</strong> Calculated cost based on operation type</li>
                <li><strong>Metadata:</strong> Additional context (job IDs, video IDs, etc.)</li>
              </ul>
            </div>
          </div>

          <div className="flex items-start gap-3 pt-4 border-t border-border/50">
            <BarChart3 className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-semibold mb-2">Per-User and Per-Key Tracking</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Usage statistics are tracked at two levels:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                <div className="rounded-lg bg-muted/30 p-4">
                  <h4 className="font-semibold text-sm mb-2">Per User</h4>
                  <p className="text-xs text-muted-foreground">
                    All requests made by a user, regardless of authentication method (session or API key)
                  </p>
                </div>
                <div className="rounded-lg bg-muted/30 p-4">
                  <h4 className="font-semibold text-sm mb-2">Per API Key</h4>
                  <p className="text-xs text-muted-foreground">
                    Requests made using a specific API key, allowing you to track usage per integration
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 pt-4 border-t border-border/50">
            <Clock className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-semibold mb-2">Time Periods</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Statistics can be filtered by time period:
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3">
                <Badge variant="outline">day</Badge>
                <Badge variant="outline">week</Badge>
                <Badge variant="outline">month</Badge>
                <Badge variant="outline">all</Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Get Usage Stats */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Get Usage Statistics</h2>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs px-2 py-1 rounded bg-blue-500/10 text-blue-500 font-bold">GET</span>
            <code className="text-sm font-mono">/usage/me</code>
            <Badge variant="outline">Session or API Key Auth</Badge>
          </div>
          
          <p className="text-muted-foreground">
            Get comprehensive usage statistics for the authenticated user. Supports both session authentication and API key authentication (requires <code className="font-mono text-xs">usage:read</code> scope).
          </p>

          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
              <span className="text-xs text-muted-foreground font-medium">Query Parameters</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`?period=month          # day | week | month | all (default: month)
&includeJobs=true       # Include recent video jobs (default: true)
&jobLimit=10           # Number of jobs to include (max: 50, default: 10)`}
              </pre>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
              <span className="text-xs text-muted-foreground font-medium">Response (200)</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "success": true,
  "data": {
    "period": "month",
    "usage": {
      "total_requests": 1250,
      "total_cost": 12.50,
      "avg_response_time": 234.5,
      "requests_by_endpoint": {
        "/api/v1/pipeline/generate": 450,
        "/api/v1/script/generate": 320,
        "/api/v1/audio/generate": 280,
        "/api/v1/media/fetch": 200
      },
      "requests_by_day": [
        { "date": "2025-01-29", "count": 45 },
        { "date": "2025-01-28", "count": 52 },
        ...
      ]
    },
    "videos": {
      "total": 125,
      "completed": 118,
      "processing": 5,
      "failed": 2
    },
    "recentJobs": {
      "jobs": [
        {
          "id": "vid_abc123",
          "jobId": "job_xyz789",
          "topic": "5 amazing facts about space",
          "title": "Amazing Space Facts",
          "status": "completed",
          "videoUrl": "https://s3.../video.mp4",
          "duration": 120,
          "cost": 0.10,
          "createdAt": "2025-01-29T10:00:00Z",
          "completedAt": "2025-01-29T10:02:15Z"
        }
      ],
      "total": 125
    }
  }
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Usage Logs */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Get Usage Logs</h2>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs px-2 py-1 rounded bg-blue-500/10 text-blue-500 font-bold">GET</span>
            <code className="text-sm font-mono">/usage/logs</code>
            <Badge>Session Auth Only</Badge>
          </div>
          
          <p className="text-muted-foreground">
            Retrieve detailed usage logs with pagination. Filter by date range, endpoint, or API key.
          </p>

          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
              <span className="text-xs text-muted-foreground font-medium">Query Parameters</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`?page=1                    # Page number (default: 1)
&pageSize=50               # Items per page (max: 100, default: 50)
&endpoint=/api/v1/...      # Filter by endpoint
&apiKeyId=key_abc123       # Filter by API key ID
&startDate=2025-01-01      # ISO 8601 date
&endDate=2025-01-31        # ISO 8601 date`}
              </pre>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
              <span className="text-xs text-muted-foreground font-medium">Response (200)</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "success": true,
  "data": {
    "logs": [
      {
        "id": 12345,
        "user_id": "usr_abc123",
        "api_key_id": "key_xyz789",
        "endpoint": "/api/v1/pipeline/generate",
        "method": "POST",
        "status_code": 200,
        "response_time_ms": 2345,
        "cost": 0.10,
        "metadata": {
          "jobId": "job_abc123",
          "videoId": "vid_xyz789"
        },
        "created_at": "2025-01-29T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "pageSize": 50,
      "total": 1250,
      "totalPages": 25
    }
  }
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Cost Tracking */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display flex items-center gap-2">
          <DollarSign className="w-6 h-6" />
          Cost Tracking
        </h2>
        
        <div className="rounded-lg border border-border bg-card p-6 space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Operation Costs</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Each operation has an associated cost that is automatically calculated and tracked:
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg bg-muted/30 p-4">
                <div className="flex items-center justify-between mb-2">
                  <code className="font-mono text-sm">script:generate</code>
                  <span className="font-semibold">$0.01</span>
                </div>
                <p className="text-xs text-muted-foreground">AI script generation</p>
              </div>
              
              <div className="rounded-lg bg-muted/30 p-4">
                <div className="flex items-center justify-between mb-2">
                  <code className="font-mono text-sm">audio:generate</code>
                  <span className="font-semibold">$0.02</span>
                </div>
                <p className="text-xs text-muted-foreground">TTS audio generation</p>
              </div>
              
              <div className="rounded-lg bg-muted/30 p-4">
                <div className="flex items-center justify-between mb-2">
                  <code className="font-mono text-sm">media:pexels</code>
                  <span className="font-semibold">$0.001</span>
                </div>
                <p className="text-xs text-muted-foreground">Fetch stock footage</p>
              </div>
              
              <div className="rounded-lg bg-muted/30 p-4">
                <div className="flex items-center justify-between mb-2">
                  <code className="font-mono text-sm">media:image</code>
                  <span className="font-semibold">$0.05</span>
                </div>
                <p className="text-xs text-muted-foreground">AI image generation</p>
              </div>
              
              <div className="rounded-lg bg-muted/30 p-4">
                <div className="flex items-center justify-between mb-2">
                  <code className="font-mono text-sm">video:generate</code>
                  <span className="font-semibold">$0.10</span>
                </div>
                <p className="text-xs text-muted-foreground">Full video generation</p>
              </div>
              
              <div className="rounded-lg bg-muted/30 p-4">
                <div className="flex items-center justify-between mb-2">
                  <code className="font-mono text-sm">youtube:upload</code>
                  <span className="font-semibold">$0.00</span>
                </div>
                <p className="text-xs text-muted-foreground">YouTube upload (free)</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-border/50">
            <h3 className="font-semibold mb-2">Get Cost Breakdown</h3>
            <div className="flex items-center gap-3 mb-3">
              <span className="font-mono text-xs px-2 py-1 rounded bg-blue-500/10 text-blue-500 font-bold">GET</span>
              <code className="text-sm font-mono">/usage/costs?period=month</code>
            </div>
            
            <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm mt-3">
              <pre className="text-foreground overflow-x-auto">
{`{
  "success": true,
  "data": {
    "period": "month",
    "total_cost": 12.50,
    "cost_by_operation": {
      "script:generate": 0.01,
      "audio:generate": 0.02,
      ...
    },
    "requests_by_endpoint": {
      "/api/v1/pipeline/generate": 450,
      ...
    }
  }
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Rate Limiting */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Rate Limit Status</h2>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs px-2 py-1 rounded bg-blue-500/10 text-blue-500 font-bold">GET</span>
            <code className="text-sm font-mono">/usage/rate-limit</code>
            <Badge>Session Auth Only</Badge>
          </div>
          
          <p className="text-muted-foreground">
            Check your current rate limit status. Rate limits are enforced per user and per API key on a daily basis.
          </p>

          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
              <span className="text-xs text-muted-foreground font-medium">Query Parameters</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`?apiKeyId=key_abc123    # Optional: Check limit for specific API key`}
              </pre>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
              <span className="text-xs text-muted-foreground font-medium">Response (200)</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "success": true,
  "data": {
    "allowed": true,
    "used": 245,
    "limit": 1000,
    "remaining": 755
  }
}`}
              </pre>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">Rate Limit Headers</h4>
            <p className="text-sm text-muted-foreground mb-3">
              When making API requests, rate limit information is included in response headers:
            </p>
            <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 755
X-RateLimit-Reset: 1738166400`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Video History */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Video History</h2>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs px-2 py-1 rounded bg-blue-500/10 text-blue-500 font-bold">GET</span>
            <code className="text-sm font-mono">/usage/videos</code>
            <Badge>Session Auth Only</Badge>
          </div>
          
          <p className="text-muted-foreground">
            Retrieve paginated list of video generation jobs with filtering options.
          </p>

          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
              <span className="text-xs text-muted-foreground font-medium">Query Parameters</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`?page=1              # Page number (default: 1)
&pageSize=50         # Items per page (max: 100, default: 50)
&status=completed    # Filter by status: pending | processing | completed | failed`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Usage Tracking Details */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display flex items-center gap-2">
          <TrendingUp className="w-6 h-6" />
          Usage Tracking Details
        </h2>
        
        <div className="rounded-lg border border-border bg-card p-6 space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Per-User Tracking</h3>
            <p className="text-sm text-muted-foreground mb-3">
              All requests made by a user are tracked together, regardless of whether they use session authentication or API keys. This provides a complete view of a user&rsquo;s API usage.
            </p>
            <ul className="text-sm text-muted-foreground space-y-1 ml-4 list-disc">
              <li>Aggregates all requests across all API keys</li>
              <li>Includes requests made via session authentication</li>
              <li>Used for user-level analytics and billing</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border/50">
            <h3 className="font-semibold mb-2">Per-Key Tracking</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Each API key has its own usage statistics, allowing you to track usage per integration, application, or environment.
            </p>
            <ul className="text-sm text-muted-foreground space-y-1 ml-4 list-disc">
              <li>Only tracks requests made with that specific API key</li>
              <li>Useful for monitoring individual integrations</li>
              <li>Helps identify which keys are most active</li>
              <li>Available via <code className="font-mono text-xs">GET /keys/:keyId</code> endpoint</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border/50">
            <h3 className="font-semibold mb-2">Metadata Storage</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Each usage log can include custom metadata for additional context:
            </p>
            <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "metadata": {
    "jobId": "job_abc123",
    "videoId": "vid_xyz789",
    "topic": "5 amazing facts about space",
    "duration": 120,
    "customField": "value"
  }
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Next Steps</h2>
        <div className="grid gap-4">
          <Link href="/docs/api/keys" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">API Key Management</h4>
              <p className="text-sm text-muted-foreground">Learn how to generate and manage API keys</p>
            </div>
          </Link>
          <Link href="/docs/api/video" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Video Generation API</h4>
              <p className="text-sm text-muted-foreground">Start generating videos with the pipeline API</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
