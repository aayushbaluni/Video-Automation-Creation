import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Video, Zap, Shield, Cloud } from '@/components/ui/icons';

export default function DocsPage() {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <div className="space-y-6">
        <h1 className="text-4xl md:text-5xl font-bold font-display tracking-tight">
          Documentation
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
          Build automated video generation into your application with our API. From script to published video in minutes.
        </p>
        <div className="flex items-center gap-4 pt-2">
          <Link href="/docs/quick-start">
            <Button size="lg">
              Get Started <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
          <Link href="/docs/api/auth">
             <Button size="lg" variant="outline">
                View API Reference
             </Button>
          </Link>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/docs/api/video" className="group">
          <div className="rounded-lg border border-border bg-card p-6 hover:shadow-md hover:border-primary/50 transition-all duration-200">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-4">
              <Video className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-2 font-display">Video Generation</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Generate full videos with AI-powered scripts, TTS voiceovers, stock footage, and custom captions.
            </p>
          </div>
        </Link>

        <Link href="/docs/api/auth" className="group">
          <div className="rounded-lg border border-border bg-card p-6 hover:shadow-md hover:border-primary/50 transition-all duration-200">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-4">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-2 font-display">Authentication</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Secure JWT sessions and API keys with scoped permissions and rate limiting.
            </p>
          </div>
        </Link>

        <Link href="/docs/features/s3-storage" className="group">
          <div className="rounded-lg border border-border bg-card p-6 hover:shadow-md hover:border-primary/50 transition-all duration-200">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-4">
              <Cloud className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-2 font-display">S3 Storage</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Permanent cloud storage with public URLs and optional CloudFront CDN integration.
            </p>
          </div>
        </Link>

        <Link href="/docs/features/mcp" className="group">
          <div className="rounded-lg border border-border bg-card p-6 hover:shadow-md hover:border-primary/50 transition-all duration-200">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-4">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-2 font-display">MCP Integration</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Connect AI assistants like Claude directly to the video generation pipeline.
            </p>
          </div>
        </Link>
      </div>

      {/* Quick Start Code */}
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold font-display mb-2">Quick Start</h2>
          <p className="text-muted-foreground">
            Make your first API request in under 5 minutes.
          </p>
        </div>
        
        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/30" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
              <div className="w-3 h-3 rounded-full bg-green-500/30" />
            </div>
            <span className="text-xs text-muted-foreground font-medium font-mono">POST /api/v1/pipeline/generate</span>
          </div>
          <div className="p-6 font-mono text-sm">
            <pre className="text-foreground overflow-x-auto">
{`{
  "topic": "5 amazing facts about space",
  "voice": "en-US-Neural2-J",
  "enableCaptions": true,
  "uploadToYouTube": false
}`}
            </pre>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Next Steps</h2>
        <div className="grid gap-4">
          <Link href="/docs/api/auth" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors group">
            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
              1
            </div>
            <div>
              <h4 className="font-semibold font-display mb-1 group-hover:text-primary transition-colors">Authentication</h4>
              <p className="text-sm text-muted-foreground">Set up JWT sessions or API keys for your application.</p>
            </div>
          </Link>

          <Link href="/docs/api/video" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors group">
            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
              2
            </div>
            <div>
              <h4 className="font-semibold font-display mb-1 group-hover:text-primary transition-colors">Generate Your First Video</h4>
              <p className="text-sm text-muted-foreground">Learn how to create videos with the full pipeline API.</p>
            </div>
          </Link>

          <Link href="/docs/guides/frontend" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors group">
            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
              3
            </div>
            <div>
              <h4 className="font-semibold font-display mb-1 group-hover:text-primary transition-colors">Frontend Integration</h4>
              <p className="text-sm text-muted-foreground">Complete examples for React, Vue, and vanilla JavaScript.</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
