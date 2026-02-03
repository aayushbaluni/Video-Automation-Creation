import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle2, Package, Database, Key, Cloud } from '@/components/ui/icons';

export default function InstallationPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold font-display tracking-tight">Installation</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Set up the VideoAI backend API server. Follow these steps to get your environment configured and running.
        </p>
      </div>

      {/* Prerequisites */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Prerequisites</h2>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold font-display">Node.js</p>
              <p className="text-sm text-muted-foreground">Version 20.0.0 or higher</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold font-display">PostgreSQL</p>
              <p className="text-sm text-muted-foreground">Version 12 or higher (for database features)</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold font-display">FFmpeg</p>
              <p className="text-sm text-muted-foreground">Required for video processing</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold font-display">pnpm</p>
              <p className="text-sm text-muted-foreground">Package manager (version 10.28.0 recommended)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Installation Steps */}
      <div className="space-y-10">
        {/* Step 1: Clone & Install */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
              1
            </div>
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              <h2 className="text-2xl font-bold font-display">Install Dependencies</h2>
            </div>
          </div>
          <p className="text-muted-foreground pl-11">
            Clone the repository and install all required dependencies using pnpm.
          </p>
          <div className="pl-11">
            <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/30" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                  <div className="w-3 h-3 rounded-full bg-green-500/30" />
                </div>
                <span className="text-xs text-muted-foreground font-medium font-mono">terminal</span>
              </div>
              <div className="p-6 font-mono text-sm">
                <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`# Install pnpm if you don't have it
npm install -g pnpm@10.28.0

# Install dependencies
pnpm install`}
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* Step 2: Environment Setup */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
              2
            </div>
            <div className="flex items-center gap-2">
              <Key className="w-5 h-5 text-primary" />
              <h2 className="text-2xl font-bold font-display">Configure Environment</h2>
            </div>
          </div>
          <p className="text-muted-foreground pl-11">
            Copy the environment template and configure your API keys and settings.
          </p>
          <div className="pl-11 space-y-4">
            <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/30" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                  <div className="w-3 h-3 rounded-full bg-green-500/30" />
                </div>
                <span className="text-xs text-muted-foreground font-medium font-mono">terminal</span>
              </div>
              <div className="p-6 font-mono text-sm">
                <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`# Copy the template
cp env.template .env

# Edit .env with your API keys
nano .env  # or use your preferred editor`}
                </pre>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
              <h3 className="font-semibold font-display text-sm">Required Environment Variables</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <span className="font-mono text-xs bg-primary/10 text-primary px-2 py-0.5 rounded shrink-0">PERPLEXITY_API_KEY</span>
                  <span className="text-muted-foreground">Script generation (get from perplexity.ai)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono text-xs bg-primary/10 text-primary px-2 py-0.5 rounded shrink-0">GOOGLE_CLOUD_TTS_API_KEY</span>
                  <span className="text-muted-foreground">Text-to-speech audio generation</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono text-xs bg-primary/10 text-primary px-2 py-0.5 rounded shrink-0">PEXELS_API_KEY</span>
                  <span className="text-muted-foreground">Stock video footage (free tier available)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono text-xs bg-primary/10 text-primary px-2 py-0.5 rounded shrink-0">JWT_SECRET</span>
                  <span className="text-muted-foreground">Authentication secret (generate with: openssl rand -hex 32)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono text-xs bg-primary/10 text-primary px-2 py-0.5 rounded shrink-0">DATABASE_URL</span>
                  <span className="text-muted-foreground">PostgreSQL connection string</span>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
              <p className="text-sm text-foreground">
                <strong className="font-semibold">Note:</strong> Pollinations.ai (image generation) works without an API key - it&apos;s completely free! Other optional services like S3, YouTube, and Google Sheets can be configured later.
              </p>
            </div>
          </div>
        </div>

        {/* Step 3: Database Setup */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
              3
            </div>
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-primary" />
              <h2 className="text-2xl font-bold font-display">Setup Database</h2>
            </div>
          </div>
          <p className="text-muted-foreground pl-11">
            Initialize the PostgreSQL database and run migrations.
          </p>
          <div className="pl-11">
            <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/30" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                  <div className="w-3 h-3 rounded-full bg-green-500/30" />
                </div>
                <span className="text-xs text-muted-foreground font-medium font-mono">terminal</span>
              </div>
              <div className="p-6 font-mono text-sm">
                <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`# Run database migrations
pnpm run db:migrate

# (Optional) Seed with initial admin user
# Set ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME in .env first
pnpm run db:seed`}
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* Step 4: Start Server */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
              4
            </div>
            <div className="flex items-center gap-2">
              <Cloud className="w-5 h-5 text-primary" />
              <h2 className="text-2xl font-bold font-display">Start the Server</h2>
            </div>
          </div>
          <p className="text-muted-foreground pl-11">
            Build and start the API server. The server will run on port 3000 by default.
          </p>
          <div className="pl-11">
            <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/30" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                  <div className="w-3 h-3 rounded-full bg-green-500/30" />
                </div>
                <span className="text-xs text-muted-foreground font-medium font-mono">terminal</span>
              </div>
              <div className="p-6 font-mono text-sm">
                <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`# Development mode (with hot reload)
pnpm run dev:api

# Production mode
pnpm run build
pnpm run start:api`}
                </pre>
              </div>
            </div>
          </div>
          <div className="pl-11 rounded-lg border border-green-500/30 bg-green-500/5 p-4">
            <p className="text-sm text-foreground">
              <strong className="font-semibold">Success!</strong> Your API server should now be running at <code className="font-mono text-xs bg-background px-1.5 py-0.5 rounded">http://localhost:3000</code>
            </p>
          </div>
        </div>
      </div>

      {/* Key Dependencies */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Key Dependencies</h2>
        <p className="text-muted-foreground">
          The backend uses these core packages for video automation:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold font-display mb-2">Video Processing</h4>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li className="font-mono">fluent-ffmpeg</li>
              <li className="font-mono">@aws-sdk/client-s3</li>
            </ul>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold font-display mb-2">AI Services</h4>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li className="font-mono">@huggingface/inference</li>
              <li className="font-mono">axios</li>
            </ul>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold font-display mb-2">API Server</h4>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li className="font-mono">express</li>
              <li className="font-mono">@modelcontextprotocol/sdk</li>
            </ul>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold font-display mb-2">Database & Auth</h4>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li className="font-mono">pg</li>
              <li className="font-mono">jsonwebtoken</li>
              <li className="font-mono">bcrypt</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Next Steps</h2>
        <div className="grid gap-4">
          <Link href="/docs/quick-start" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Quick Start Guide</h4>
              <p className="text-sm text-muted-foreground">Generate your first video in 5 minutes</p>
            </div>
            <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
          </Link>
          <Link href="/docs/api/auth" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">API Authentication</h4>
              <p className="text-sm text-muted-foreground">Set up JWT sessions and API keys</p>
            </div>
            <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
          </Link>
          <Link href="/docs/features/s3-storage" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">S3 Storage Setup</h4>
              <p className="text-sm text-muted-foreground">Configure permanent video URLs</p>
            </div>
            <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
