import React from 'react';
import Link from 'next/link';
import { Cloud, CheckCircle2, AlertCircle } from '@/components/ui/icons';

export default function S3StoragePage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Cloud className="w-10 h-10 text-primary" />
          <h1 className="text-4xl font-bold font-display tracking-tight">S3 Storage</h1>
        </div>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Enable permanent cloud storage for generated videos with AWS S3. Get public URLs that never expire and optional CloudFront CDN integration.
        </p>
      </div>

      {/* Benefits */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Why Use S3 Storage?</h2>
        <div className="grid gap-4">
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold mb-1">Permanent URLs</h4>
              <p className="text-sm text-muted-foreground">Videos stored indefinitely with public URLs that never expire</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold mb-1">Scalable Storage</h4>
              <p className="text-sm text-muted-foreground">AWS infrastructure handles unlimited video storage and bandwidth</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold mb-1">CDN Integration</h4>
              <p className="text-sm text-muted-foreground">Optional CloudFront CDN for faster global video delivery</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold mb-1">Direct Sharing</h4>
              <p className="text-sm text-muted-foreground">Share video URLs directly without API authentication</p>
            </div>
          </div>
        </div>
      </div>

      {/* Configuration */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Configuration</h2>
        
        <p className="text-muted-foreground">
          Add these environment variables to your backend configuration:
        </p>

        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/30" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
              <div className="w-3 h-3 rounded-full bg-green-500/30" />
            </div>
            <span className="text-xs text-muted-foreground font-medium font-mono">.env</span>
          </div>
          <div className="p-4 font-mono text-sm">
            <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`# AWS Credentials
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=your-secret-key

# S3 Configuration
AWS_S3_BUCKET=your-bucket-name
AWS_S3_REGION=us-east-1
ENABLE_S3_UPLOAD=true

# Optional: CloudFront CDN
AWS_CLOUDFRONT_URL=https://d1234567890.cloudfront.net`}
            </pre>
          </div>
        </div>
      </div>

      {/* URL Types */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">URL Types</h2>
        
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left py-3 px-4 font-semibold">URL Type</th>
                <th className="text-left py-3 px-4 font-semibold">Permanent</th>
                <th className="text-left py-3 px-4 font-semibold">Speed</th>
                <th className="text-left py-3 px-4 font-semibold">Use Case</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="py-3 px-4 font-mono text-xs">S3 Direct</td>
                <td className="py-3 px-4"><CheckCircle2 className="w-4 h-4 text-success" /></td>
                <td className="py-3 px-4">Good</td>
                <td className="py-3 px-4 text-muted-foreground">Direct S3 bucket access</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-xs">CloudFront</td>
                <td className="py-3 px-4"><CheckCircle2 className="w-4 h-4 text-success" /></td>
                <td className="py-3 px-4">Fast (CDN)</td>
                <td className="py-3 px-4 text-muted-foreground">Global delivery, recommended</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-xs">API Download</td>
                <td className="py-3 px-4"><AlertCircle className="w-4 h-4 text-warning" /></td>
                <td className="py-3 px-4">-</td>
                <td className="py-3 px-4 text-muted-foreground">2hr expiry, temporary only</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Response Format */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Response Format</h2>
        
        <p className="text-muted-foreground">
          When S3 is enabled, video generation responses include permanent URLs:
        </p>

        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="p-4 font-mono text-sm">
            <pre className="text-foreground overflow-x-auto">
{`{
  "result": {
    "video": {
      "title": "Amazing Video #Shorts",
      "duration": 58,
      
      // Permanent S3 URL (use this!)
      "publicUrl": "https://bucket.s3.us-east-1.amazonaws.com/videos/video.mp4",
      "s3Key": "videos/user_123/video_123.mp4",
      
      // Temporary API URL (expires in 2 hours)
      "downloadUrl": "/api/v1/assets/asset_xyz/download",
      "expiresAt": "2026-01-29T14:00:00.000Z"
    }
  }
}`}
            </pre>
          </div>
        </div>
      </div>

      {/* Frontend Usage */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Frontend Implementation</h2>
        
        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/30" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
              <div className="w-3 h-3 rounded-full bg-green-500/30" />
            </div>
            <span className="text-xs text-muted-foreground font-medium font-mono">TypeScript</span>
          </div>
          <div className="p-4 font-mono text-sm">
            <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`// Get the best video URL
function getVideoUrl(result: VideoResult): string {
  // Prefer permanent S3 URL
  if (result.publicUrl) {
    return result.publicUrl;
  }
  // Fallback to temporary URL
  return \`\${API_BASE}\${result.downloadUrl}\`;
}

// Display in video player
function VideoPlayer({ result }: Props) {
  const videoUrl = getVideoUrl(result);
  
  return (
    <video controls>
      <source src={videoUrl} type="video/mp4" />
    </video>
  );
}

// Share video link
function shareVideo(result: VideoResult) {
  if (result.publicUrl) {
    navigator.clipboard.writeText(result.publicUrl);
    alert('Permanent URL copied!');
  } else {
    alert('S3 not enabled - URL is temporary');
  }
}`}
            </pre>
          </div>
        </div>
      </div>

      {/* S3 Bucket Setup */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">S3 Bucket Setup</h2>
        
        <p className="text-muted-foreground">
          For public video URLs, configure your S3 bucket with this policy:
        </p>

        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/30" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
              <div className="w-3 h-3 rounded-full bg-green-500/30" />
            </div>
            <span className="text-xs text-muted-foreground font-medium font-mono">bucket-policy.json</span>
          </div>
          <div className="p-4 font-mono text-sm">
            <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::your-bucket-name/videos/*"
  }]
}`}
            </pre>
          </div>
        </div>
      </div>

      {/* Cost Info */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Cost Considerations</h2>
        
        <div className="rounded-lg border border-border bg-card p-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <div className="font-semibold">S3 Storage</div>
                <div className="text-sm text-muted-foreground">Per GB per month</div>
              </div>
              <div className="text-lg font-bold font-mono">$0.023</div>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <div className="font-semibold">S3 Transfer</div>
                <div className="text-sm text-muted-foreground">Per GB (first 10TB)</div>
              </div>
              <div className="text-lg font-bold font-mono">$0.09</div>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <div className="font-semibold">CloudFront</div>
                <div className="text-sm text-muted-foreground">Per GB (faster, global)</div>
              </div>
              <div className="text-lg font-bold font-mono">$0.085</div>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-border">
            <div className="text-sm text-muted-foreground">
              <strong>Example:</strong> 10MB video viewed 1,000 times ≈ <strong className="text-foreground">$0.90/month</strong>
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
              <p className="text-sm text-muted-foreground">Generate videos with S3 storage</p>
            </div>
          </Link>
          <Link href="/docs/features/youtube" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">YouTube Upload</h4>
              <p className="text-sm text-muted-foreground">Auto-upload to YouTube Shorts</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
