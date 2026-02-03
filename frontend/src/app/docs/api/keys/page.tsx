import React from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Key, Shield, Clock, RotateCcw } from '@/components/ui/icons';

export default function APIKeysPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold font-display tracking-tight">API Key Management</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Generate and manage API keys for server-to-server integrations. Keys provide secure, scoped access to the VideoAI API with configurable rate limits and expiration dates.
        </p>
      </div>

      {/* Overview */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Overview</h2>
        
        <div className="rounded-lg border border-border bg-card p-6 space-y-4">
          <div className="flex items-start gap-3">
            <Key className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-semibold mb-2">Key Generation</h3>
              <p className="text-sm text-muted-foreground mb-3">
                API keys are generated using cryptographically secure random generation. Each key consists of:
              </p>
              <ul className="text-sm text-muted-foreground space-y-1 ml-4 list-disc">
                <li><strong>Prefix:</strong> <code className="font-mono text-xs">sk_live_</code> (production) or <code className="font-mono text-xs">sk_test_</code> (testing)</li>
                <li><strong>Secret:</strong> A 32-character random string</li>
                <li><strong>Hash:</strong> The secret is hashed using SHA-256 before storage</li>
              </ul>
            </div>
          </div>

          <div className="flex items-start gap-3 pt-4 border-t border-border/50">
            <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />
            <div>
              <h3 className="font-semibold mb-2">Important Security Notes</h3>
              <ul className="text-sm text-muted-foreground space-y-1 ml-4 list-disc">
                <li>The full secret key is <strong>only shown once</strong> at creation</li>
                <li>Keys are stored as hashes - the original secret cannot be recovered</li>
                <li>Maximum of 10 active keys per user</li>
                <li>Keys require verified email addresses to create</li>
                <li>Always use HTTPS when transmitting keys</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Create API Key */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Create API Key</h2>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs px-2 py-1 rounded bg-green-500/10 text-green-500 font-bold">POST</span>
            <code className="text-sm font-mono">/keys</code>
            <Badge variant="outline">Requires Verified Email</Badge>
          </div>
          
          <p className="text-muted-foreground">
            Create a new API key with specific scopes and rate limits. The secret key is returned only once - save it immediately!
          </p>

          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
              <span className="text-xs text-muted-foreground font-medium">Request Body</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "name": "Production Server Key",
  "scopes": ["pipeline:execute", "usage:read"],
  "rateLimit": 1000,
  "expiresAt": "2025-12-31T23:59:59Z",
  "isTest": false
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
    "key": {
      "id": "key_abc123xyz",
      "key_prefix": "sk_live_",
      "name": "Production Server Key",
      "scopes": ["pipeline:execute", "usage:read"],
      "rate_limit": 1000,
      "expires_at": "2025-12-31T23:59:59Z",
      "created_at": "2025-01-29T10:00:00Z",
      "is_active": true
    },
    "secretKey": "sk_live_EXAMPLE_KEY_DO_NOT_USE_IN_PRODUCTION_1234567890",
    "warning": "Save this secret key now. You won't be able to see it again!"
  }
}`}
              </pre>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-4 space-y-3">
            <h4 className="font-semibold flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Request Parameters
            </h4>
            <div className="space-y-2 text-sm">
              <div>
                <code className="font-mono text-primary">name</code>
                <span className="text-muted-foreground ml-2">(required)</span>
                <p className="text-muted-foreground text-xs mt-1">Descriptive name for the key (1-100 characters)</p>
              </div>
              <div>
                <code className="font-mono text-primary">scopes</code>
                <span className="text-muted-foreground ml-2">(required)</span>
                <p className="text-muted-foreground text-xs mt-1">Array of permission scopes (see available scopes below)</p>
              </div>
              <div>
                <code className="font-mono text-primary">rateLimit</code>
                <span className="text-muted-foreground ml-2">(optional)</span>
                <p className="text-muted-foreground text-xs mt-1">Daily request limit (1-10000, default: 100)</p>
              </div>
              <div>
                <code className="font-mono text-primary">expiresAt</code>
                <span className="text-muted-foreground ml-2">(optional)</span>
                <p className="text-muted-foreground text-xs mt-1">ISO 8601 datetime when key expires (null for no expiration)</p>
              </div>
              <div>
                <code className="font-mono text-primary">isTest</code>
                <span className="text-muted-foreground ml-2">(optional)</span>
                <p className="text-muted-foreground text-xs mt-1">Set to true to generate a test key (prefix: sk_test_)</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Available Scopes */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Available Scopes</h2>
        
        <div className="rounded-lg border border-border bg-card p-6">
          <p className="text-muted-foreground mb-4 text-sm">
            Scopes define what actions an API key can perform. Use the principle of least privilege - only grant the minimum permissions needed.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Script Operations</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <code className="font-mono text-primary">script:read</code>
                  <p className="text-muted-foreground text-xs mt-1">Read script data</p>
                </div>
                <div>
                  <code className="font-mono text-primary">script:write</code>
                  <p className="text-muted-foreground text-xs mt-1">Generate scripts</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Audio Operations</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <code className="font-mono text-primary">audio:read</code>
                  <p className="text-muted-foreground text-xs mt-1">Read audio data</p>
                </div>
                <div>
                  <code className="font-mono text-primary">audio:write</code>
                  <p className="text-muted-foreground text-xs mt-1">Generate TTS audio</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Media Operations</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <code className="font-mono text-primary">media:read</code>
                  <p className="text-muted-foreground text-xs mt-1">Read media data</p>
                </div>
                <div>
                  <code className="font-mono text-primary">media:write</code>
                  <p className="text-muted-foreground text-xs mt-1">Fetch/generate images and videos</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Video Operations</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <code className="font-mono text-primary">video:read</code>
                  <p className="text-muted-foreground text-xs mt-1">Read video data</p>
                </div>
                <div>
                  <code className="font-mono text-primary">video:write</code>
                  <p className="text-muted-foreground text-xs mt-1">Generate videos</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-sm">YouTube Operations</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <code className="font-mono text-primary">youtube:read</code>
                  <p className="text-muted-foreground text-xs mt-1">Read YouTube data</p>
                </div>
                <div>
                  <code className="font-mono text-primary">youtube:write</code>
                  <p className="text-muted-foreground text-xs mt-1">Upload videos to YouTube</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Special Scopes</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <code className="font-mono text-primary">pipeline:execute</code>
                  <p className="text-muted-foreground text-xs mt-1">Execute full video generation pipeline</p>
                </div>
                <div>
                  <code className="font-mono text-primary">usage:read</code>
                  <p className="text-muted-foreground text-xs mt-1">Read usage statistics</p>
                </div>
                <div>
                  <code className="font-mono text-primary">*</code>
                  <p className="text-muted-foreground text-xs mt-1">All permissions (use with caution)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* List Keys */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">List API Keys</h2>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs px-2 py-1 rounded bg-blue-500/10 text-blue-500 font-bold">GET</span>
            <code className="text-sm font-mono">/keys</code>
          </div>
          
          <p className="text-muted-foreground">
            Retrieve all API keys for the authenticated user. Includes usage statistics for each key.
          </p>

          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
              <span className="text-xs text-muted-foreground font-medium">Response (200)</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "success": true,
  "data": {
    "keys": [
      {
        "id": "key_abc123",
        "key_prefix": "sk_live_",
        "name": "Production Server Key",
        "scopes": ["pipeline:execute"],
        "rate_limit": 1000,
        "expires_at": null,
        "last_used_at": "2025-01-29T08:30:00Z",
        "created_at": "2025-01-15T10:00:00Z",
        "is_active": true,
        "stats": {
          "total_requests": 1250,
          "total_cost": 12.50,
          "last_used": "2025-01-29T08:30:00Z"
        }
      }
    ]
  }
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Update Key */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Update API Key</h2>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs px-2 py-1 rounded bg-yellow-500/10 text-yellow-500 font-bold">PATCH</span>
            <code className="text-sm font-mono">/keys/:keyId</code>
          </div>
          
          <p className="text-muted-foreground">
            Update an API key&rsquo;s name, scopes, rate limit, or expiration date. The secret key cannot be changed - use rotation instead.
          </p>

          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
              <span className="text-xs text-muted-foreground font-medium">Request Body</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "name": "Updated Key Name",
  "scopes": ["pipeline:execute", "usage:read"],
  "rateLimit": 2000,
  "expiresAt": "2026-12-31T23:59:59Z"
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Rotate Key */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display flex items-center gap-2">
          <RotateCcw className="w-6 h-6" />
          Rotate API Key
        </h2>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs px-2 py-1 rounded bg-green-500/10 text-green-500 font-bold">POST</span>
            <code className="text-sm font-mono">/keys/:keyId/rotate</code>
            <Badge variant="outline">Requires Verified Email</Badge>
          </div>
          
          <p className="text-muted-foreground">
            Generate a new API key with the same settings and automatically revoke the old one. Useful for key rotation security practices.
          </p>

          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <h4 className="font-semibold mb-2">How Rotation Works</h4>
                <ol className="text-sm text-muted-foreground space-y-1 ml-4 list-decimal">
                  <li>A new key is generated with the same scopes, rate limit, and expiration</li>
                  <li>The old key is automatically deactivated (is_active = false)</li>
                  <li>The new secret key is returned (shown only once)</li>
                  <li>All existing usage logs remain associated with the old key ID</li>
                </ol>
              </div>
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
    "key": {
      "id": "key_new123",
      "key_prefix": "sk_live_",
      "name": "Production Server Key (rotated)",
      ...
    },
    "secretKey": "sk_live_EXAMPLE_ROTATED_KEY_DO_NOT_USE_9876543210",
    "warning": "Save this new secret key now. The old key has been revoked."
  }
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Revoke Key */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Revoke API Key</h2>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs px-2 py-1 rounded bg-red-500/10 text-red-500 font-bold">DELETE</span>
            <code className="text-sm font-mono">/keys/:keyId</code>
          </div>
          
          <p className="text-muted-foreground">
            Permanently delete an API key. This action cannot be undone. The key will immediately stop working.
          </p>

          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border/50 bg-muted/50">
              <span className="text-xs text-muted-foreground font-medium">Response (200)</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "success": true,
  "message": "API key revoked successfully"
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Using API Keys */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Using API Keys</h2>
        
        <div className="rounded-lg border border-border bg-card p-6 space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Authentication Header</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Include your API key in the <code className="font-mono text-xs">X-API-Key</code> header:
            </p>
            <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
              <code className="text-foreground">X-API-Key: sk_live_EXAMPLE_KEY_DO_NOT_USE_IN_PRODUCTION_1234567890</code>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Scope Validation</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Each endpoint requires specific scopes. If your key lacks the required scope, you&rsquo;ll receive a 403 Forbidden response:
            </p>
            <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "success": false,
  "error": "Missing required scope: pipeline:execute"
}`}
              </pre>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Rate Limiting</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Rate limits are enforced per key. When exceeded, you&rsquo;ll receive a 429 Too Many Requests response with rate limit headers:
            </p>
            <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 245
X-RateLimit-Reset: 1738166400`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Next Steps</h2>
        <div className="grid gap-4">
          <Link href="/docs/api/usage" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Usage Statistics</h4>
              <p className="text-sm text-muted-foreground">Learn how usage is tracked per user and API key</p>
            </div>
          </Link>
          <Link href="/docs/api/auth" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Authentication Guide</h4>
              <p className="text-sm text-muted-foreground">Complete authentication documentation</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
