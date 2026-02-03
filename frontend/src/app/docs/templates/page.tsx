import React from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Zap, Smile, Type } from '@/components/ui/icons';

export default function TemplatesPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold font-display tracking-tight">Caption Templates</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Choose from four distinct caption styles to match your video&rsquo;s tone and audience. Each template offers unique visual effects and animations.
        </p>
      </div>

      {/* Template Overview */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Available Templates</h2>
        
        <div className="grid gap-6 md:grid-cols-2">
          {/* Karaoke Template */}
          <div className="rounded-lg border border-border bg-card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-primary" />
              <h3 className="text-xl font-bold font-display">Karaoke</h3>
              <Badge className="ml-auto">Default</Badge>
            </div>
            <p className="text-muted-foreground">
              Classic TikTok-style karaoke captions with word-by-word highlighting. Words light up as they&rsquo;re spoken, creating an engaging visual rhythm.
            </p>
            <div className="space-y-2">
              <div className="text-sm font-semibold">Features:</div>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>Word-by-word highlighting</li>
                <li>Smooth color transitions</li>
                <li>Perfect for music and energetic content</li>
              </ul>
            </div>
          </div>

          {/* Bounce Template */}
          <div className="rounded-lg border border-border bg-card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-yellow-500" />
              <h3 className="text-xl font-bold font-display">Bounce</h3>
            </div>
            <p className="text-muted-foreground">
              Dynamic bouncing animation that makes words pop as they&rsquo;re spoken. Great for energetic, fast-paced content.
            </p>
            <div className="space-y-2">
              <div className="text-sm font-semibold">Features:</div>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>Bouncing word animations</li>
                <li>High energy visual style</li>
                <li>Ideal for viral content</li>
              </ul>
            </div>
          </div>

          {/* Emoji Template */}
          <div className="rounded-lg border border-border bg-card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Smile className="w-6 h-6 text-green-500" />
              <h3 className="text-xl font-bold font-display">Emoji</h3>
            </div>
            <p className="text-muted-foreground">
              Playful captions with emoji integration and fun animations. Perfect for casual, friendly content.
            </p>
            <div className="space-y-2">
              <div className="text-sm font-semibold">Features:</div>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>Emoji-enhanced text</li>
                <li>Friendly, approachable style</li>
                <li>Great for social media</li>
              </ul>
            </div>
          </div>

          {/* Simple Template */}
          <div className="rounded-lg border border-border bg-card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Type className="w-6 h-6 text-blue-500" />
              <h3 className="text-xl font-bold font-display">Simple</h3>
            </div>
            <p className="text-muted-foreground">
              Clean, minimal captions without animations. Professional and unobtrusive, perfect for educational or corporate content.
            </p>
            <div className="space-y-2">
              <div className="text-sm font-semibold">Features:</div>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>No animations or effects</li>
                <li>Clean, readable text</li>
                <li>Professional appearance</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Caption Positions */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Caption Positions</h2>
        <p className="text-muted-foreground">
          Control where captions appear on screen. Choose the position that best fits your video composition.
        </p>
        
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left py-3 px-4 font-semibold">Position</th>
                <th className="text-left py-3 px-4 font-semibold">Value</th>
                <th className="text-left py-3 px-4 font-semibold">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="py-3 px-4 font-semibold">Top</td>
                <td className="py-3 px-4 font-mono text-xs">top</td>
                <td className="py-3 px-4 text-muted-foreground">Captions appear at the top of the video</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Center</td>
                <td className="py-3 px-4 font-mono text-xs">center</td>
                <td className="py-3 px-4 text-muted-foreground">Captions appear in the center (default)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Bottom</td>
                <td className="py-3 px-4 font-mono text-xs">bottom</td>
                <td className="py-3 px-4 text-muted-foreground">Captions appear at the bottom</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* API Usage */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Using Templates in API Requests</h2>
        
        <div className="space-y-4">
          <h3 className="text-xl font-semibold font-display">Basic Example</h3>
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
  -H &ldquo;X-API-Key: YOUR_API_KEY&rdquo; \\
  -H &ldquo;Content-Type: application/json&rdquo; \\
  -d '{
    &ldquo;topic&rdquo;: &ldquo;5 mind-blowing facts about quantum physics&rdquo;,
    &ldquo;enableCaptions&rdquo;: true,
    &ldquo;captionStyle&rdquo;: &ldquo;karaoke&rdquo;,
    &ldquo;captionPosition&rdquo;: &ldquo;center&rdquo;
  }'`}
              </pre>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold font-display">All Template Examples</h3>
          
          <div className="space-y-3">
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="font-semibold">Karaoke Style</span>
              </div>
              <div className="rounded bg-muted/50 p-3 font-mono text-xs">
                <pre className="text-foreground">&ldquo;captionStyle&rdquo;: &ldquo;karaoke&rdquo;</pre>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-yellow-500" />
                <span className="font-semibold">Bounce Style</span>
              </div>
              <div className="rounded bg-muted/50 p-3 font-mono text-xs">
                <pre className="text-foreground">&ldquo;captionStyle&rdquo;: &ldquo;bounce&rdquo;</pre>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Smile className="w-4 h-4 text-green-500" />
                <span className="font-semibold">Emoji Style</span>
              </div>
              <div className="rounded bg-muted/50 p-3 font-mono text-xs">
                <pre className="text-foreground">&ldquo;captionStyle&rdquo;: &ldquo;emoji&rdquo;</pre>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Type className="w-4 h-4 text-blue-500" />
                <span className="font-semibold">Simple Style</span>
              </div>
              <div className="rounded bg-muted/50 p-3 font-mono text-xs">
                <pre className="text-foreground">&ldquo;captionStyle&rdquo;: &ldquo;simple&rdquo;</pre>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold font-display">Complete Request Example</h3>
          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/30" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                <div className="w-3 h-3 rounded-full bg-green-500/30" />
              </div>
              <span className="text-xs text-muted-foreground font-medium font-mono">JSON</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <pre className="text-foreground overflow-x-auto">
{`{
  &ldquo;topic&rdquo;: &ldquo;10 productivity tips for remote workers&rdquo;,
  &ldquo;title&rdquo;: &ldquo;Remote Work Productivity&rdquo;,
  &ldquo;enableCaptions&rdquo;: true,
  &ldquo;captionStyle&rdquo;: &ldquo;bounce&rdquo;,
  &ldquo;captionPosition&rdquo;: &ldquo;bottom&rdquo;,
  &ldquo;voice&rdquo;: &ldquo;en-US-Neural2-F&rdquo;
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Parameter Reference */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Parameter Reference</h2>
        
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left py-3 px-4 font-semibold">Parameter</th>
                <th className="text-left py-3 px-4 font-semibold">Type</th>
                <th className="text-left py-3 px-4 font-semibold">Required</th>
                <th className="text-left py-3 px-4 font-semibold">Default</th>
                <th className="text-left py-3 px-4 font-semibold">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="py-3 px-4 font-mono text-xs">enableCaptions</td>
                <td className="py-3 px-4">boolean</td>
                <td className="py-3 px-4"><Badge variant="outline">Optional</Badge></td>
                <td className="py-3 px-4 font-mono text-xs">true</td>
                <td className="py-3 px-4 text-muted-foreground">true | false</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-xs">captionStyle</td>
                <td className="py-3 px-4">string</td>
                <td className="py-3 px-4"><Badge variant="outline">Optional</Badge></td>
                <td className="py-3 px-4 font-mono text-xs">karaoke</td>
                <td className="py-3 px-4 text-muted-foreground">karaoke | bounce | emoji | simple</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-xs">captionPosition</td>
                <td className="py-3 px-4">string</td>
                <td className="py-3 px-4"><Badge variant="outline">Optional</Badge></td>
                <td className="py-3 px-4 font-mono text-xs">center</td>
                <td className="py-3 px-4 text-muted-foreground">top | center | bottom</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Best Practices */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Best Practices</h2>
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">Choose the Right Style</h4>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li><strong>Karaoke:</strong> Best for music videos, energetic content, and viral TikTok-style videos</li>
              <li><strong>Bounce:</strong> Perfect for fast-paced, high-energy content and entertainment videos</li>
              <li><strong>Emoji:</strong> Ideal for casual, friendly content and social media posts</li>
              <li><strong>Simple:</strong> Use for educational content, tutorials, and professional presentations</li>
            </ul>
          </div>
          
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">Position Considerations</h4>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li><strong>Top:</strong> Use when important visuals are in the lower portion of the frame</li>
              <li><strong>Center:</strong> Default choice, works well for most content types</li>
              <li><strong>Bottom:</strong> Traditional subtitle position, familiar to viewers</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Related Documentation</h2>
        <div className="grid gap-4">
          <Link href="/docs/voices" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Voice Options</h4>
              <p className="text-sm text-muted-foreground">Learn about available TTS voices and how to specify them</p>
            </div>
          </Link>
          <Link href="/docs/api/video" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Video Generation API</h4>
              <p className="text-sm text-muted-foreground">Complete API reference for video generation</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
