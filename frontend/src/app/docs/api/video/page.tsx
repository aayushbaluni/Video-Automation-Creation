import React from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { AlertCircle } from '@/components/ui/icons';

export default function VideoGenerationPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold font-display tracking-tight">Video Generation API</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Generate complete videos from a topic with AI scripts, TTS voiceovers, stock footage, and customizable captions.
        </p>
      </div>

      {/* Generate Video */}
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs px-2 py-1 rounded bg-green-500/10 text-green-500 font-bold">POST</span>
          <code className="text-sm font-mono">/pipeline/generate</code>
        </div>

        <div className="rounded-lg border border-info/50 bg-info/5 p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-info shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-info mb-1">Asynchronous Operation</p>
            <p className="text-muted-foreground">
              Video generation is asynchronous and returns a jobId immediately. Poll the status endpoint to track progress.
            </p>
          </div>
        </div>

        {/* Request Parameters */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold font-display">Request Parameters</h3>
          
          <div className="rounded-lg border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold">Parameter</th>
                  <th className="text-left py-3 px-4 font-semibold">Type</th>
                  <th className="text-left py-3 px-4 font-semibold">Required</th>
                  <th className="text-left py-3 px-4 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">topic</td>
                  <td className="py-3 px-4">string</td>
                  <td className="py-3 px-4"><Badge>Required</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">Video topic (max 500 chars)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">voice</td>
                  <td className="py-3 px-4">string</td>
                  <td className="py-3 px-4"><Badge variant="outline">Optional</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">TTS voice ID (default: en-US-Neural2-J)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">enableCaptions</td>
                  <td className="py-3 px-4">boolean</td>
                  <td className="py-3 px-4"><Badge variant="outline">Optional</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">Enable captions (default: true)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">captionStyle</td>
                  <td className="py-3 px-4">string</td>
                  <td className="py-3 px-4"><Badge variant="outline">Optional</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">karaoke | bounce | emoji | simple</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">uploadToYouTube</td>
                  <td className="py-3 px-4">boolean</td>
                  <td className="py-3 px-4"><Badge variant="outline">Optional</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">Auto-upload to YouTube (default: false)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Request Example */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold font-display">Example Request</h3>
          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/30" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                <div className="w-3 h-3 rounded-full bg-green-500/30" />
              </div>
              <span className="text-xs text-muted-foreground font-medium font-mono">cURL</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`curl -X POST https://api.videoai.com/v1/pipeline/generate \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "topic": "5 mind-blowing facts about quantum physics",
    "voice": "en-US-Neural2-J",
    "enableCaptions": true,
    "captionStyle": "karaoke",
    "captionPosition": "center",
    "uploadToYouTube": false
  }'`}
              </pre>
            </div>
          </div>
        </div>

        {/* Response */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold font-display">Response (202 Accepted)</h3>
          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "success": true,
  "data": {
    "jobId": "job_abc123def456",
    "status": "queued",
    "message": "Video generation started",
    "estimatedTime": 120,
    "statusUrl": "/api/v1/pipeline/status/job_abc123def456"
  }
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Check Status */}
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs px-2 py-1 rounded bg-blue-500/10 text-blue-500 font-bold">GET</span>
          <code className="text-sm font-mono">/pipeline/status/:jobId</code>
        </div>

        <p className="text-muted-foreground">
          Poll this endpoint to track video generation progress. Returns detailed progress information including current step and estimated time remaining.
        </p>

        {/* Pipeline Steps */}
        <div className="rounded-lg border border-border bg-card p-6">
          <h4 className="font-semibold mb-4">Pipeline Steps</h4>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">1</div>
              <div>
                <div className="font-medium text-sm">Script Generation</div>
                <div className="text-xs text-muted-foreground">AI generates video script (15%)</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">2</div>
              <div>
                <div className="font-medium text-sm">Audio Generation</div>
                <div className="text-xs text-muted-foreground">Text-to-speech voiceover (20%)</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">3</div>
              <div>
                <div className="font-medium text-sm">Media Fetching</div>
                <div className="text-xs text-muted-foreground">Stock videos + AI images (25%)</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">4</div>
              <div>
                <div className="font-medium text-sm">Video Rendering</div>
                <div className="text-xs text-muted-foreground">FFmpeg compositing (30%)</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">5</div>
              <div>
                <div className="font-medium text-sm">Upload (Optional)</div>
                <div className="text-xs text-muted-foreground">S3 & YouTube (10%)</div>
              </div>
            </div>
          </div>
        </div>

        {/* Status Response */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold font-display">Status Response</h3>
          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "success": true,
  "data": {
    "jobId": "job_abc123",
    "status": "running",
    "progress": {
      "percent": 45,
      "step": 3,
      "totalSteps": 5,
      "currentStep": "Media Fetching",
      "message": "Fetching stock videos and AI images..."
    },
    "estimatedTimeRemaining": 65,
    "polling": {
      "recommended": 3000,
      "min": 1000,
      "max": 10000
    }
  }
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Completed Job */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Completed Job Response</h2>
        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="p-4 font-mono text-sm">
            <pre className="text-foreground overflow-x-auto">
{`{
  "status": "completed",
  "result": {
    "videoUrl": "https://bucket.s3.amazonaws.com/videos/video.mp4",
    "title": "5 Mind-Blowing Facts About Quantum Physics",
    "duration": 58,
    "youtubeUrl": "https://youtube.com/shorts/abc123",
    "cost": {
      "total": 0.23
    }
  }
}`}
            </pre>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Next Steps</h2>
        <div className="grid gap-4">
          <Link href="/docs/guides/frontend" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Frontend Integration</h4>
              <p className="text-sm text-muted-foreground">React polling examples and hooks</p>
            </div>
          </Link>
          <Link href="/docs/features/s3-storage" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">S3 Storage</h4>
              <p className="text-sm text-muted-foreground">Enable permanent video URLs</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
