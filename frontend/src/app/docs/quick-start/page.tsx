import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle2, Settings } from '@/components/ui/icons';

export default function QuickStartPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold font-display tracking-tight">Quick Start</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Get started with VideoAI in 5 minutes. Generate your first AI-powered video with minimal setup.
        </p>
      </div>

      {/* Prerequisites Note */}
      <div className="rounded-lg border border-blue-500/30 bg-blue-500/5 p-4">
        <p className="text-sm text-foreground">
          <strong className="font-semibold">New to VideoAI?</strong> Make sure you&apos;ve completed the <Link href="/docs/installation" className="text-primary hover:underline font-semibold">installation guide</Link> first, including setting up your environment variables and database.
        </p>
      </div>

      {/* Steps */}
      <div className="space-y-10">
        {/* Step 1 */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
              1
            </div>
            <h2 className="text-2xl font-bold font-display">Create an Account</h2>
          </div>
          <p className="text-muted-foreground pl-11">
            Sign up for a free account to get your API credentials. You can register via the API or use the web interface.
          </p>
          <div className="pl-11">
            <Link href="/register">
              <Button>
                Create Account <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Step 2 */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
              2
            </div>
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" />
              <h2 className="text-2xl font-bold font-display">Get Your API Key</h2>
            </div>
          </div>
          <p className="text-muted-foreground pl-11">
            Navigate to your dashboard and create a new API key with the permissions you need. Alternatively, you can use the default API key from your <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">.env</code> file&apos;s <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">API_KEYS</code> variable.
          </p>
          <div className="pl-11 rounded-lg border border-border bg-muted/30 p-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground font-medium">Recommended scopes for testing:</p>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  pipeline
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  script
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  audio
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  media
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3 */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
              3
            </div>
            <h2 className="text-2xl font-bold font-display">Make Your First Request</h2>
          </div>
          <p className="text-muted-foreground pl-11">
            Use the API to generate your first video. Here&apos;s a simple example using cURL:
          </p>
          <div className="pl-11">
            <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/30" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                  <div className="w-3 h-3 rounded-full bg-green-500/30" />
                </div>
                <span className="text-xs text-muted-foreground font-medium font-mono">request.sh</span>
              </div>
              <div className="p-6 font-mono text-sm">
                <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`curl -X POST http://localhost:3000/api/v1/pipeline/generate \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "topic": "5 amazing facts about space",
    "voice": "en-US-Neural2-J",
    "enableCaptions": true,
    "captionStyle": "karaoke"
  }'`}
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* Step 4 */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
              4
            </div>
            <h2 className="text-2xl font-bold font-display">Poll for Results</h2>
          </div>
          <p className="text-muted-foreground pl-11">
            Video generation is asynchronous. Use the jobId from the response to check status:
          </p>
          <div className="pl-11">
            <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/30" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                  <div className="w-3 h-3 rounded-full bg-green-500/30" />
                </div>
                <span className="text-xs text-muted-foreground font-medium font-mono">poll.sh</span>
              </div>
              <div className="p-6 font-mono text-sm">
                <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`curl http://localhost:3000/api/v1/pipeline/status/JOB_ID \\
  -H "X-API-Key: YOUR_API_KEY"`}
                </pre>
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
              <h4 className="font-semibold font-display mb-1">Full API Reference</h4>
              <p className="text-sm text-muted-foreground">Explore all endpoints and parameters</p>
            </div>
            <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
          </Link>
          <Link href="/docs/guides/frontend" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Frontend Integration</h4>
              <p className="text-sm text-muted-foreground">React, Vue, and JavaScript examples</p>
            </div>
            <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
          </Link>
          <Link href="/docs/features/s3-storage" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">S3 Storage Setup</h4>
              <p className="text-sm text-muted-foreground">Enable permanent video URLs</p>
            </div>
            <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
