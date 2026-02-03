import React from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

export default function AuthenticationPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold font-display tracking-tight">Authentication</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          VideoAI supports two authentication methods: JWT sessions for web applications and API keys for server-to-server integrations.
        </p>
      </div>

      {/* Authentication Methods */}
      <div className="space-y-8">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold font-display">Authentication Methods</h2>
          
          <div className="grid gap-6">
            {/* JWT Sessions */}
            <div className="rounded-lg border border-border bg-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <Badge>Recommended for Web Apps</Badge>
              </div>
              <h3 className="text-xl font-bold font-display mb-3">JWT Sessions</h3>
              <p className="text-muted-foreground mb-4">
                Use JWT tokens for user-facing applications. Tokens expire after 15 minutes and can be refreshed using refresh tokens.
              </p>
              <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
                <div className="text-muted-foreground mb-2">Header:</div>
                <code className="text-foreground">Authorization: Bearer eyJhbGciOiJIUzI1NiIs...</code>
              </div>
            </div>

            {/* API Keys */}
            <div className="rounded-lg border border-border bg-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <Badge variant="outline">For Server Integrations</Badge>
              </div>
              <h3 className="text-xl font-bold font-display mb-3">API Keys</h3>
              <p className="text-muted-foreground mb-4">
                Use API keys for server-to-server communication, MCP integrations, and automation. Keys don&apos;t expire but can be revoked.
              </p>
              <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
                <div className="text-muted-foreground mb-2">Header:</div>
                <code className="text-foreground">X-API-Key: sk_live_abc123...</code>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Register & Login */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Register & Login</h2>
        
        {/* Register */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs px-2 py-1 rounded bg-green-500/10 text-green-500 font-bold">POST</span>
            <code className="text-sm font-mono">/auth/register</code>
          </div>
          
          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
              <span className="text-xs text-muted-foreground font-medium">Request Body</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}`}
              </pre>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
              <span className="text-xs text-muted-foreground font-medium">Response (201)</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "success": true,
  "data": {
    "user": {
      "id": "usr_abc123",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "user"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJI...",
      "refreshToken": "eyJhbGciOiJI...",
      "expiresIn": 900
    }
  }
}`}
              </pre>
            </div>
          </div>
        </div>

        {/* Login */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs px-2 py-1 rounded bg-green-500/10 text-green-500 font-bold">POST</span>
            <code className="text-sm font-mono">/auth/login</code>
          </div>
          
          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
              <span className="text-xs text-muted-foreground font-medium">Request Body</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "email": "user@example.com",
  "password": "securePassword123"
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* API Keys */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">API Keys</h2>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs px-2 py-1 rounded bg-green-500/10 text-green-500 font-bold">POST</span>
            <code className="text-sm font-mono">/keys</code>
          </div>
          
          <p className="text-muted-foreground">
            Create API keys with specific scopes and rate limits. Keys are only shown once at creation.
          </p>

          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-3">Available Scopes</h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-sm">
                <code className="font-mono text-primary">admin</code>
                <p className="text-muted-foreground text-xs mt-1">Full access</p>
              </div>
              <div className="text-sm">
                <code className="font-mono text-primary">pipeline</code>
                <p className="text-muted-foreground text-xs mt-1">Video generation</p>
              </div>
              <div className="text-sm">
                <code className="font-mono text-primary">script</code>
                <p className="text-muted-foreground text-xs mt-1">Script generation</p>
              </div>
              <div className="text-sm">
                <code className="font-mono text-primary">audio</code>
                <p className="text-muted-foreground text-xs mt-1">TTS audio</p>
              </div>
              <div className="text-sm">
                <code className="font-mono text-primary">media</code>
                <p className="text-muted-foreground text-xs mt-1">Images/videos</p>
              </div>
              <div className="text-sm">
                <code className="font-mono text-primary">read</code>
                <p className="text-muted-foreground text-xs mt-1">Read-only</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Next Steps</h2>
        <div className="grid gap-4">
          <Link href="/docs/api/video" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Video Generation API</h4>
              <p className="text-sm text-muted-foreground">Start generating videos</p>
            </div>
          </Link>
          <Link href="/docs/api/keys" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">API Key Management</h4>
              <p className="text-sm text-muted-foreground">Full key management endpoints</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
