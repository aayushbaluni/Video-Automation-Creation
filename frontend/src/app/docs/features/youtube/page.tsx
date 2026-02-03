import React from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Youtube, CheckCircle2, AlertCircle, ArrowRight, Key, RefreshCw } from '@/components/ui/icons';

export default function YouTubePage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Youtube className="w-10 h-10 text-primary" />
          <h1 className="text-4xl font-bold font-display tracking-tight">YouTube Integration</h1>
        </div>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Automatically upload generated videos to YouTube Shorts using OAuth 2.0 authentication. Videos are uploaded directly after generation or manually via API.
        </p>
      </div>

      {/* OAuth Flow */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">OAuth 2.0 Authentication Flow</h2>
        
        <p className="text-muted-foreground">
          The backend uses Google OAuth 2.0 with refresh tokens for seamless YouTube uploads. Here&rsquo;s how it works:
        </p>

        <div className="rounded-lg border border-border bg-card p-6">
          <div className="space-y-6">
            {/* Step 1 */}
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">1</div>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold mb-2">Get OAuth Credentials</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Create a Google Cloud project and enable the YouTube Data API v3:
                </p>
                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground ml-4">
                  <li>Go to <a href="https://console.cloud.google.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Google Cloud Console</a></li>
                  <li>Create a new project or select existing one</li>
                  <li>Enable &ldquo;YouTube Data API v3&rdquo;</li>
                  <li>Go to &ldquo;Credentials&rdquo; → &ldquo;Create Credentials&rdquo; → &ldquo;OAuth client ID&rdquo;</li>
                  <li>Choose &ldquo;Web application&rdquo; type</li>
                  <li>Add authorized redirect URI: <code className="px-1.5 py-0.5 bg-muted rounded text-xs">https://developers.google.com/oauthplayground</code></li>
                </ol>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">2</div>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold mb-2">Get Refresh Token via OAuth Playground</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Use Google&rsquo;s OAuth Playground to generate a refresh token:
                </p>
                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground ml-4">
                  <li>Go to <a href="https://developers.google.com/oauthplayground" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">OAuth 2.0 Playground</a></li>
                  <li>Click the gear icon (⚙️) in top right</li>
                  <li>Check &ldquo;Use your own OAuth credentials&rdquo;</li>
                  <li>Enter your Client ID and Client Secret</li>
                  <li>In the left panel, find &ldquo;YouTube Data API v3&rdquo;</li>
                  <li>Select scope: <code className="px-1.5 py-0.5 bg-muted rounded text-xs">https://www.googleapis.com/auth/youtube.upload</code></li>
                  <li>Click &ldquo;Authorize APIs&rdquo; and sign in with your YouTube account</li>
                  <li>Click &ldquo;Exchange authorization code for tokens&rdquo;</li>
                  <li>Copy the <strong>Refresh Token</strong> (not the access token)</li>
                </ol>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">3</div>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold mb-2">Configure Backend Environment</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Add the credentials to your backend <code className="px-1.5 py-0.5 bg-muted rounded text-xs">.env</code> file:
                </p>
                <div className="rounded-lg border border-border bg-muted/30 overflow-hidden mt-3">
                  <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
                    <Key className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground font-medium font-mono">.env</span>
                  </div>
                  <div className="p-4 font-mono text-sm">
                    <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`# YouTube OAuth Credentials
YOUTUBE_CLIENT_ID=your-client-id.apps.googleusercontent.com
YOUTUBE_CLIENT_SECRET=your-client-secret
YOUTUBE_REFRESH_TOKEN=your-refresh-token-from-playground`}
                    </pre>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 4 */}
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">4</div>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold mb-2">Automatic Token Refresh</h4>
                <p className="text-sm text-muted-foreground">
                  The backend automatically refreshes access tokens when they expire (every ~1 hour). 
                  The refresh token is long-lived and doesn&rsquo;t need to be regenerated unless revoked.
                </p>
                <div className="mt-3 rounded-lg border border-info/50 bg-info/5 p-4 flex gap-3">
                  <RefreshCw className="w-5 h-5 text-info shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-info mb-1">Token Management</p>
                    <p className="text-muted-foreground">
                      Access tokens are refreshed automatically when they expire (within 5 minutes of expiry). 
                      No manual intervention needed!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Automatic Uploads */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Automatic Uploads After Generation</h2>
        
        <p className="text-muted-foreground">
          Videos can be automatically uploaded to YouTube immediately after generation completes. 
          This happens in the pipeline&rsquo;s upload phase (Phase 5b).
        </p>

        <div className="rounded-lg border border-success/50 bg-success/5 p-4 flex gap-3">
          <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-success mb-1">Seamless Integration</p>
            <p className="text-muted-foreground">
              When <code className="px-1.5 py-0.5 bg-muted rounded text-xs">uploadToYouTube: true</code> is set, 
              the video is uploaded automatically after rendering completes. No separate API call needed!
            </p>
          </div>
        </div>

        {/* Pipeline Flow */}
        <div className="rounded-lg border border-border bg-card p-6">
          <h4 className="font-semibold mb-4">Pipeline Flow with YouTube Upload</h4>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">1</div>
              <div className="flex-1">
                <div className="font-medium text-sm">Script Generation</div>
                <div className="text-xs text-muted-foreground">AI generates video script</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">2</div>
              <div className="flex-1">
                <div className="font-medium text-sm">Audio Generation</div>
                <div className="text-xs text-muted-foreground">Text-to-speech voiceover</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">3</div>
              <div className="flex-1">
                <div className="font-medium text-sm">Media Fetching</div>
                <div className="text-xs text-muted-foreground">Stock videos + AI images</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">4</div>
              <div className="flex-1">
                <div className="font-medium text-sm">Video Rendering</div>
                <div className="text-xs text-muted-foreground">FFmpeg compositing</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-success/10 text-success flex items-center justify-center text-xs font-bold">
                <Youtube className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="font-medium text-sm">YouTube Upload</div>
                <div className="text-xs text-muted-foreground">
                  Automatic upload to YouTube Shorts (if <code className="px-1 py-0.5 bg-muted rounded text-xs">uploadToYouTube: true</code>)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Code Example */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold font-display">Example: Generate with Auto-Upload</h3>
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
    "uploadToYouTube": true,
    "privacyStatus": "private",
    "title": "Quantum Physics Explained #Shorts",
    "description": "Learn about quantum physics in 60 seconds!",
    "tags": ["quantum", "physics", "science", "shorts"]
  }'`}
              </pre>
            </div>
          </div>
        </div>

        {/* Response with YouTube URL */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold font-display">Response Includes YouTube URL</h3>
          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "status": "completed",
  "result": {
    "videoId": "dQw4w9WgXcQ",
    "title": "Quantum Physics Explained #Shorts",
    "duration": 58,
    "watchUrl": "https://youtube.com/shorts/dQw4w9WgXcQ",
    "thumbnailUrl": "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    "status": {
      "uploadStatus": "uploaded",
      "privacyStatus": "private"
    }
  }
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Manual Uploads */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Manual Uploads via API</h2>
        
        <p className="text-muted-foreground">
          You can also upload videos manually after generation using the YouTube upload endpoint. 
          This is useful when you want to review the video before uploading or upload multiple times with different metadata.
        </p>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs px-2 py-1 rounded bg-green-500/10 text-green-500 font-bold">POST</span>
            <code className="text-sm font-mono">/youtube/upload</code>
            <Badge variant="outline">Requires: youtube:write scope</Badge>
          </div>

          {/* Request Parameters */}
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
                  <td className="py-3 px-4 font-mono text-xs">videoId</td>
                  <td className="py-3 px-4">string</td>
                  <td className="py-3 px-4"><Badge>Required</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">Asset ID from video generation</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">title</td>
                  <td className="py-3 px-4">string</td>
                  <td className="py-3 px-4"><Badge>Required</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">Video title (max 100 chars)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">description</td>
                  <td className="py-3 px-4">string</td>
                  <td className="py-3 px-4"><Badge variant="outline">Optional</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">Video description (max 5000 chars)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">tags</td>
                  <td className="py-3 px-4">string[]</td>
                  <td className="py-3 px-4"><Badge variant="outline">Optional</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">Array of tags (max 50)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">privacyStatus</td>
                  <td className="py-3 px-4">enum</td>
                  <td className="py-3 px-4"><Badge variant="outline">Optional</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">private | unlisted | public (default: private)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">categoryId</td>
                  <td className="py-3 px-4">string</td>
                  <td className="py-3 px-4"><Badge variant="outline">Optional</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">YouTube category ID (default: 28 = Science & Technology)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">madeForKids</td>
                  <td className="py-3 px-4">boolean</td>
                  <td className="py-3 px-4"><Badge variant="outline">Optional</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground">COPPA compliance flag (default: false)</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Example Request */}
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
{`curl -X POST https://api.videoai.com/v1/youtube/upload \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "videoId": "asset_abc123def456",
    "title": "Amazing Video #Shorts",
    "description": "Check out this amazing video!",
    "tags": ["shorts", "amazing", "video"],
    "privacyStatus": "public",
    "categoryId": "28"
  }'`}
              </pre>
            </div>
          </div>

          {/* Response */}
          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  "success": true,
  "data": {
    "videoId": "dQw4w9WgXcQ",
    "channelId": "UC...",
    "title": "Amazing Video #Shorts",
    "description": "Check out this amazing video!",
    "publishedAt": "2026-01-29T12:00:00.000Z",
    "status": {
      "uploadStatus": "uploaded",
      "privacyStatus": "public"
    },
    "thumbnailUrl": "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    "watchUrl": "https://youtube.com/shorts/dQw4w9WgXcQ"
  }
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Other Endpoints */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Other YouTube Endpoints</h2>
        
        <div className="space-y-4">
          {/* List Videos */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="font-mono text-xs px-2 py-1 rounded bg-blue-500/10 text-blue-500 font-bold">GET</span>
              <code className="text-sm font-mono">/youtube/videos</code>
              <Badge variant="outline">Requires: youtube:read scope</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              List videos uploaded to your YouTube channel. Supports <code className="px-1.5 py-0.5 bg-muted rounded text-xs">?max=10</code> query parameter.
            </p>
            <div className="rounded-lg border border-border bg-muted/30 p-3 font-mono text-xs">
              <pre className="text-foreground overflow-x-auto">
{`GET /youtube/videos?max=10`}
              </pre>
            </div>
          </div>

          {/* Get Video Details */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="font-mono text-xs px-2 py-1 rounded bg-blue-500/10 text-blue-500 font-bold">GET</span>
              <code className="text-sm font-mono">/youtube/video/:videoId</code>
              <Badge variant="outline">Requires: youtube:read scope</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Get detailed information about a specific YouTube video including statistics.
            </p>
            <div className="rounded-lg border border-border bg-muted/30 p-3 font-mono text-xs">
              <pre className="text-foreground overflow-x-auto">
{`GET /youtube/video/dQw4w9WgXcQ`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Privacy Status */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Privacy Status Options</h2>
        
        <div className="grid gap-4">
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <div className="w-2 h-2 rounded-full bg-red-500 mt-2 shrink-0" />
            <div>
              <h4 className="font-semibold mb-1">Private</h4>
              <p className="text-sm text-muted-foreground">
                Only you can view the video. Perfect for reviewing before making public. Default option.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <div className="w-2 h-2 rounded-full bg-yellow-500 mt-2 shrink-0" />
            <div>
              <h4 className="font-semibold mb-1">Unlisted</h4>
              <p className="text-sm text-muted-foreground">
                Anyone with the link can view, but it won&rsquo;t appear in search results or your channel.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <div className="w-2 h-2 rounded-full bg-green-500 mt-2 shrink-0" />
            <div>
              <h4 className="font-semibold mb-1">Public</h4>
              <p className="text-sm text-muted-foreground">
                Everyone can view and it appears in search results and your channel.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Error Handling */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Error Handling</h2>
        
        <div className="rounded-lg border border-warning/50 bg-warning/5 p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-warning mb-2">Common Errors</p>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <strong className="text-foreground">Invalid refresh token:</strong> Regenerate using OAuth Playground
              </li>
              <li>
                <strong className="text-foreground">API quota exceeded:</strong> YouTube API has daily limits. Wait or request quota increase
              </li>
              <li>
                <strong className="text-foreground">Access forbidden:</strong> Ensure OAuth credentials have <code className="px-1.5 py-0.5 bg-muted rounded text-xs">youtube.upload</code> scope
              </li>
              <li>
                <strong className="text-foreground">Asset not found:</strong> Video asset expired (default: 2 hours retention)
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Best Practices */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Best Practices</h2>
        
        <div className="grid gap-4">
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold mb-1">Start with Private</h4>
              <p className="text-sm text-muted-foreground">
                Upload videos as <code className="px-1.5 py-0.5 bg-muted rounded text-xs">private</code> first, 
                review them, then change to <code className="px-1.5 py-0.5 bg-muted rounded text-xs">public</code> manually on YouTube.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold mb-1">Use Descriptive Titles</h4>
              <p className="text-sm text-muted-foreground">
                Include <code className="px-1.5 py-0.5 bg-muted rounded text-xs">#Shorts</code> in titles for YouTube Shorts. 
                The backend automatically adds it if missing.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold mb-1">Monitor API Quota</h4>
              <p className="text-sm text-muted-foreground">
                YouTube API has daily quotas. Monitor usage in Google Cloud Console to avoid hitting limits.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold mb-1">Handle Upload Failures</h4>
              <p className="text-sm text-muted-foreground">
                If automatic upload fails, the video is still saved locally. You can retry upload manually via API.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Next Steps</h2>
        <div className="grid gap-4">
          <Link href="/docs/api/video" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <ArrowRight className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold font-display mb-1">Video Generation API</h4>
              <p className="text-sm text-muted-foreground">Learn how to generate videos with YouTube auto-upload</p>
            </div>
          </Link>
          <Link href="/docs/features/s3-storage" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <ArrowRight className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold font-display mb-1">S3 Storage</h4>
              <p className="text-sm text-muted-foreground">Enable permanent cloud storage for videos</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
