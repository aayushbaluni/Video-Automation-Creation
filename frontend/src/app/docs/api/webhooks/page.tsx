import React from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, Shield } from '@/components/ui/icons';

export default function WebhooksPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold font-display tracking-tight">Webhooks</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Receive real-time notifications when video generation jobs complete or fail. Webhooks eliminate the need for polling and provide instant updates to your application.
        </p>
      </div>

      {/* Overview */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Overview</h2>
        <p className="text-muted-foreground">
          When you start a video generation job, you can optionally provide a webhook URL. Our API will send HTTP POST requests to your endpoint when the job status changes to <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">completed</code> or <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">failed</code>.
        </p>

        <div className="rounded-lg border border-info/50 bg-info/5 p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-info shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-info mb-1">Asynchronous Notifications</p>
            <p className="text-muted-foreground">
              Webhooks are sent asynchronously after job completion. Your endpoint should respond with a 2xx status code within 30 seconds. Failed webhooks are retried up to 3 times with exponential backoff.
            </p>
          </div>
        </div>
      </div>

      {/* Setup */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Setting Up Webhooks</h2>
        
        <p className="text-muted-foreground">
          Include <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">webhookUrl</code> and optionally <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">webhookSecret</code> in your pipeline generation request:
        </p>

        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/30" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
              <div className="w-3 h-3 rounded-full bg-green-500/30" />
            </div>
            <span className="text-xs text-muted-foreground font-medium font-mono">Request Example</span>
          </div>
          <div className="p-4 font-mono text-sm">
            <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`curl -X POST https://api.videoai.com/v1/pipeline/generate \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "topic": "5 mind-blowing facts about quantum physics",
    "webhookUrl": "https://your-app.com/webhooks/video-complete",
    "webhookSecret": "your-secret-key-here"
  }'`}
            </pre>
          </div>
        </div>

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
                  <td className="py-3 px-4 font-mono text-xs">webhookUrl</td>
                  <td className="py-3 px-4">string (URL)</td>
                  <td className="py-3 px-4"><Badge variant="outline">Optional</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">HTTPS URL to receive webhook notifications</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">webhookSecret</td>
                  <td className="py-3 px-4">string</td>
                  <td className="py-3 px-4"><Badge variant="outline">Optional</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">Secret key for HMAC signature verification (recommended)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Webhook Events */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Webhook Events</h2>
        
        <p className="text-muted-foreground">
          Two types of events are sent via webhooks:
        </p>

        <div className="grid gap-4">
          {/* Job Completed */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              <h3 className="text-xl font-bold font-display">job.completed</h3>
              <Badge className="bg-green-500/10 text-green-500">Success</Badge>
            </div>
            <p className="text-muted-foreground mb-4">
              Sent when a video generation job completes successfully.
            </p>
            
            <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "event": "job.completed",
  "jobId": "job_abc123def456",
  "type": "pipeline",
  "status": "completed",
  "result": {
    "assetId": "asset_xyz789",
    "videoId": "youtube_video_id",
    "videoPath": "/path/to/video.mp4",
    "videoUrl": "https://bucket.s3.amazonaws.com/videos/video.mp4",
    "s3Key": "videos/user123/video.mp4",
    "title": "5 Mind-Blowing Facts About Quantum Physics",
    "description": "...",
    "duration": 58,
    "cost": {
      "total": 0.23,
      "script": 0.01,
      "audio": 0.05,
      "images": 0.12,
      "rendering": 0.05
    },
    "metrics": {
      "imagesGenerated": 5,
      "videosFetched": 5,
      "renderTime": 45
    }
  },
  "createdAt": "2026-01-29T10:00:00.000Z",
  "completedAt": "2026-01-29T10:02:15.000Z"
}`}
              </pre>
            </div>
          </div>

          {/* Job Failed */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <h3 className="text-xl font-bold font-display">job.failed</h3>
              <Badge variant="error">Error</Badge>
            </div>
            <p className="text-muted-foreground mb-4">
              Sent when a video generation job fails.
            </p>
            
            <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "event": "job.failed",
  "jobId": "job_abc123def456",
  "type": "pipeline",
  "status": "failed",
  "error": {
    "code": "PIPELINE_FAILED",
    "message": "Failed to generate script",
    "details": {
      "errors": [
        {
          "message": "Perplexity API error: Rate limit exceeded"
        }
      ]
    }
  },
  "createdAt": "2026-01-29T10:00:00.000Z",
  "completedAt": "2026-01-29T10:01:30.000Z"
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Security */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Security & Signature Verification</h2>
        
        <div className="rounded-lg border border-warning/50 bg-warning/5 p-4 flex gap-3">
          <Shield className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-warning mb-1">Always Verify Webhooks</p>
            <p className="text-muted-foreground">
              To ensure webhooks are authentic and haven&apos;t been tampered with, always verify the HMAC signature using your webhook secret.
            </p>
          </div>
        </div>

        <p className="text-muted-foreground">
          When you provide a <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">webhookSecret</code>, our API includes an <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">X-Webhook-Signature</code> header with an HMAC SHA256 signature of the request body.
        </p>

        <div className="space-y-4">
          <h3 className="text-xl font-bold font-display">Webhook Headers</h3>
          
          <div className="rounded-lg border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold">Header</th>
                  <th className="text-left py-3 px-4 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">Content-Type</td>
                  <td className="py-3 px-4 text-muted-foreground">application/json</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">X-Webhook-Event</td>
                  <td className="py-3 px-4 text-muted-foreground">job.completed or job.failed</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">X-Job-Id</td>
                  <td className="py-3 px-4 text-muted-foreground">The job ID (e.g., job_abc123)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">X-Webhook-Signature</td>
                  <td className="py-3 px-4 text-muted-foreground">sha256=... (HMAC signature, only if webhookSecret provided)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-bold font-display">Verification Example</h3>
          
          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/30" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                <div className="w-3 h-3 rounded-full bg-green-500/30" />
              </div>
              <span className="text-xs text-muted-foreground font-medium font-mono">Node.js</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`const crypto = require('crypto');

function verifyWebhookSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');
  
  const receivedSignature = signature.replace('sha256=', '');
  
  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature),
    Buffer.from(receivedSignature)
  );
}

// In your webhook handler
app.post('/webhooks/video-complete', (req, res) => {
  const signature = req.headers['x-webhook-signature'];
  const secret = process.env.WEBHOOK_SECRET;
  
  if (!verifyWebhookSignature(req.body, signature, secret)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  // Process webhook...
  res.status(200).json({ received: true });
});`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Retry Logic */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Retry Logic</h2>
        
        <p className="text-muted-foreground">
          If your webhook endpoint doesn&apos;t respond with a 2xx status code within 30 seconds, we will retry the webhook delivery:
        </p>

        <div className="rounded-lg border border-border bg-card p-6">
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold mt-0.5">1</div>
              <div>
                <div className="font-medium">Initial Attempt</div>
                <div className="text-muted-foreground text-xs">Immediate delivery</div>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold mt-0.5">2</div>
              <div>
                <div className="font-medium">First Retry</div>
                <div className="text-muted-foreground text-xs">After 1 second (exponential backoff)</div>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold mt-0.5">3</div>
              <div>
                <div className="font-medium">Second Retry</div>
                <div className="text-muted-foreground text-xs">After 2 seconds</div>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold mt-0.5">4</div>
              <div>
                <div className="font-medium">Final Retry</div>
                <div className="text-muted-foreground text-xs">After 4 seconds</div>
              </div>
            </li>
          </ul>
        </div>

        <div className="rounded-lg border border-info/50 bg-info/5 p-4">
          <p className="text-sm text-muted-foreground">
            <strong className="text-info">Best Practice:</strong> Your webhook endpoint should respond quickly (within 5 seconds) and process the webhook asynchronously if needed. Use a job queue or background worker for heavy processing.
          </p>
        </div>
      </div>

      {/* Best Practices */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Best Practices</h2>
        
        <div className="grid gap-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">1. Always Use HTTPS</h4>
            <p className="text-sm text-muted-foreground">
              Webhook URLs must use HTTPS to ensure secure transmission of data.
            </p>
          </div>
          
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">2. Verify Signatures</h4>
            <p className="text-sm text-muted-foreground">
              Always verify the HMAC signature to ensure the webhook is authentic and hasn&apos;t been tampered with.
            </p>
          </div>
          
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">3. Respond Quickly</h4>
            <p className="text-sm text-muted-foreground">
              Respond with a 2xx status code within 30 seconds. Process webhook data asynchronously if needed.
            </p>
          </div>
          
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">4. Handle Idempotency</h4>
            <p className="text-sm text-muted-foreground">
              Webhooks may be retried, so ensure your handler is idempotent. Use the jobId to prevent duplicate processing.
            </p>
          </div>
          
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">5. Log Webhook Events</h4>
            <p className="text-sm text-muted-foreground">
              Log all incoming webhooks for debugging and audit purposes.
            </p>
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
              <p className="text-sm text-muted-foreground">Learn how to start video generation jobs</p>
            </div>
          </Link>
          <Link href="/docs/api/errors" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Error Handling</h4>
              <p className="text-sm text-muted-foreground">Understand API error codes and responses</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
