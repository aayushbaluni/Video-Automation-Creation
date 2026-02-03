import React from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Shield, Key, User, Clock } from '@/components/ui/icons';

export default function RateLimitsPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Shield className="w-10 h-10 text-primary" />
          <h1 className="text-4xl font-bold font-display tracking-tight">Rate Limits</h1>
        </div>
        <p className="text-lg text-muted-foreground leading-relaxed">
          VideoAI implements rate limiting to ensure fair usage and protect against abuse. Limits are applied per authentication method and endpoint type.
        </p>
      </div>

      {/* Default Limits Overview */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Default Limits</h2>
        
        <div className="grid gap-6">
          {/* Authenticated Users */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <User className="w-5 h-5 text-primary" />
              <h3 className="text-xl font-bold font-display">Authenticated Users</h3>
              <Badge>JWT Sessions</Badge>
            </div>
            <p className="text-muted-foreground mb-4">
              Users authenticated with JWT tokens have separate rate limit tracking per user ID.
            </p>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div>
                  <div className="font-semibold">Global API Limit</div>
                  <div className="text-sm text-muted-foreground">All endpoints (except specialized)</div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-lg">100</div>
                  <div className="text-sm text-muted-foreground">per minute</div>
                </div>
              </div>
              <div className="text-sm text-muted-foreground pl-3 border-l-2 border-primary/20">
                Tracked by: <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">userId</code>
              </div>
            </div>
          </div>

          {/* API Keys */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Key className="w-5 h-5 text-primary" />
              <h3 className="text-xl font-bold font-display">API Keys</h3>
              <Badge variant="outline">Server Integrations</Badge>
            </div>
            <p className="text-muted-foreground mb-4">
              API keys have separate rate limit tracking per key ID, independent from user accounts.
            </p>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div>
                  <div className="font-semibold">Global API Limit</div>
                  <div className="text-sm text-muted-foreground">All endpoints (except specialized)</div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-lg">100</div>
                  <div className="text-sm text-muted-foreground">per minute</div>
                </div>
              </div>
              <div className="text-sm text-muted-foreground pl-3 border-l-2 border-primary/20">
                Tracked by: <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">apiKey.id</code>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-muted/30 p-4">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h4 className="font-semibold mb-2">Important Note</h4>
              <p className="text-sm text-muted-foreground">
                Authenticated users and API keys share the <strong>same default limit</strong> (100 requests per minute), 
                but they are tracked <strong>independently</strong>. This means:
              </p>
              <ul className="text-sm text-muted-foreground mt-2 space-y-1 list-disc list-inside">
                <li>Each user account has its own 100 req/min limit</li>
                <li>Each API key has its own 100 req/min limit</li>
                <li>Using both methods simultaneously gives you 200 req/min total</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Specialized Rate Limiters */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Specialized Rate Limits</h2>
        <p className="text-muted-foreground">
          Certain endpoints have stricter rate limits to prevent abuse and protect system resources.
        </p>

        <div className="grid gap-4">
          {/* Login Rate Limiter */}
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold font-display">Login Attempts</h3>
              <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">
                Security Critical
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Protection against brute force attacks on authentication endpoints.
            </p>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
              <div>
                <div className="font-semibold text-sm">Limit</div>
                <div className="text-xs text-muted-foreground">Per IP + Email</div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold">5 attempts</div>
                <div className="text-xs text-muted-foreground">per 15 minutes</div>
              </div>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              <code className="font-mono bg-muted px-1.5 py-0.5 rounded">/auth/login</code> • Successful logins don&apos;t count
            </div>
          </div>

          {/* Registration Rate Limiter */}
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold font-display">Account Registration</h3>
              <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/20">
                Anti-Spam
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Prevents account spam and abuse of the registration system.
            </p>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
              <div>
                <div className="font-semibold text-sm">Limit</div>
                <div className="text-xs text-muted-foreground">Per IP Address</div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold">3 registrations</div>
                <div className="text-xs text-muted-foreground">per hour</div>
              </div>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              <code className="font-mono bg-muted px-1.5 py-0.5 rounded">/auth/register</code>
            </div>
          </div>

          {/* Password Reset Rate Limiter */}
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold font-display">Password Reset Requests</h3>
              <Badge variant="outline" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">
                Abuse Prevention
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Limits password reset requests to prevent email spam and abuse.
            </p>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
              <div>
                <div className="font-semibold text-sm">Limit</div>
                <div className="text-xs text-muted-foreground">Per IP + Email</div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold">3 requests</div>
                <div className="text-xs text-muted-foreground">per hour</div>
              </div>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              <code className="font-mono bg-muted px-1.5 py-0.5 rounded">/auth/reset-password</code>
            </div>
          </div>

          {/* Strict Rate Limiter */}
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold font-display">Expensive Operations</h3>
              <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">
                Resource Protection
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Stricter limits for computationally expensive operations like video generation and rendering.
            </p>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
              <div>
                <div className="font-semibold text-sm">Limit</div>
                <div className="text-xs text-muted-foreground">Per User/API Key</div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold">5 requests</div>
                <div className="text-xs text-muted-foreground">per minute</div>
              </div>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              <code className="font-mono bg-muted px-1.5 py-0.5 rounded">/pipeline/generate</code> • Video rendering endpoints
            </div>
          </div>

          {/* Upload Rate Limiter */}
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold font-display">File Uploads</h3>
              <Badge variant="outline" className="bg-purple-500/10 text-purple-500 border-purple-500/20">
                Storage Protection
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Limits upload operations to prevent storage abuse and manage bandwidth.
            </p>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
              <div>
                <div className="font-semibold text-sm">Limit</div>
                <div className="text-xs text-muted-foreground">Per User/API Key</div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold">10 uploads</div>
                <div className="text-xs text-muted-foreground">per hour</div>
              </div>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              <code className="font-mono bg-muted px-1.5 py-0.5 rounded">/assets/upload</code> • Asset upload endpoints
            </div>
          </div>
        </div>
      </div>

      {/* Rate Limit Headers */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Rate Limit Headers</h2>
        <p className="text-muted-foreground">
          All API responses include rate limit information in standard HTTP headers.
        </p>

        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
            <span className="text-xs text-muted-foreground font-medium">Response Headers</span>
          </div>
          <div className="p-4 font-mono text-sm space-y-2">
            <div>
              <span className="text-muted-foreground">X-RateLimit-Limit:</span>{' '}
              <span className="text-foreground">100</span>
            </div>
            <div>
              <span className="text-muted-foreground">X-RateLimit-Remaining:</span>{' '}
              <span className="text-foreground">95</span>
            </div>
            <div>
              <span className="text-muted-foreground">X-RateLimit-Reset:</span>{' '}
              <span className="text-foreground">1640995200</span>
            </div>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">X-RateLimit-Limit</code>
            <span className="text-muted-foreground">Maximum number of requests allowed in the current window</span>
          </div>
          <div className="flex items-start gap-2">
            <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">X-RateLimit-Remaining</code>
            <span className="text-muted-foreground">Number of requests remaining in the current window</span>
          </div>
          <div className="flex items-start gap-2">
            <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">X-RateLimit-Reset</code>
            <span className="text-muted-foreground">Unix timestamp when the rate limit window resets</span>
          </div>
        </div>
      </div>

      {/* Rate Limit Errors */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Rate Limit Errors</h2>
        <p className="text-muted-foreground">
          When a rate limit is exceeded, the API returns a <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">429 Too Many Requests</code> status code.
        </p>

        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
            <span className="text-xs text-muted-foreground font-medium">Error Response (429)</span>
          </div>
          <div className="p-4 font-mono text-sm">
            <pre className="text-foreground overflow-x-auto">
{`{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Limit: 100 requests per 60 seconds."
  }
}`}
            </pre>
          </div>
        </div>

        <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-4">
          <h4 className="font-semibold mb-2 text-yellow-600 dark:text-yellow-400">Handling Rate Limits</h4>
          <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
            <li>Implement exponential backoff when receiving 429 responses</li>
            <li>Monitor the <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">X-RateLimit-Remaining</code> header to prevent hitting limits</li>
            <li>Use the <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">X-RateLimit-Reset</code> header to schedule retries</li>
            <li>Consider using multiple API keys for high-volume applications</li>
          </ul>
        </div>
      </div>

      {/* Configuration */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Configuration</h2>
        <p className="text-muted-foreground">
          Default rate limits can be configured via environment variables.
        </p>

        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
            <span className="text-xs text-muted-foreground font-medium">Environment Variables</span>
          </div>
          <div className="p-4 font-mono text-sm space-y-3">
            <div>
              <div className="text-muted-foreground mb-1">Global API Rate Limit:</div>
              <code className="text-foreground">API_RATE_LIMIT_REQUESTS=100</code>
              <span className="text-muted-foreground ml-2">{'// Requests per window'}</span>
            </div>
            <div>
              <div className="text-muted-foreground mb-1">Rate Limit Window:</div>
              <code className="text-foreground">API_RATE_LIMIT_WINDOW_MS=60000</code>
              <span className="text-muted-foreground ml-2">{'// Window in milliseconds (default: 60 seconds)'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Next Steps</h2>
        <div className="grid gap-4">
          <Link href="/docs/api/auth" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Authentication</h4>
              <p className="text-sm text-muted-foreground">Learn about JWT tokens and API keys</p>
            </div>
          </Link>
          <Link href="/docs/api/video" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Video Generation API</h4>
              <p className="text-sm text-muted-foreground">Start generating videos with rate limits in mind</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
