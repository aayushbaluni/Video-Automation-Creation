import React from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Volume2, Mic, Radio } from '@/components/ui/icons';

export default function VoicesPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold font-display tracking-tight">Text-to-Speech Voices</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Choose from Google Cloud Text-to-Speech voices to customize your video&rsquo;s narration. All voices use advanced Neural2 technology for natural-sounding speech.
        </p>
      </div>

      {/* Quick Start */}
      <div className="rounded-lg border border-info/50 bg-info/5 p-6 space-y-3">
        <div className="flex items-center gap-3">
          <Mic className="w-5 h-5 text-info" />
          <h2 className="text-xl font-bold font-display">Quick Start</h2>
        </div>
        <p className="text-muted-foreground">
          Specify a voice in your API request using the <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">voice</code> parameter. 
          If omitted, the default voice (<code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">en-US-Neural2-J</code>) will be used.
        </p>
        <div className="rounded bg-muted/50 p-3 font-mono text-xs mt-2">
          <pre className="text-foreground">&ldquo;voice&rdquo;: &ldquo;en-US-Neural2-F&rdquo;</pre>
        </div>
      </div>

      {/* Recommended Voices */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Recommended Voices</h2>
        <p className="text-muted-foreground">
          These voices are optimized for natural-sounding narration and are recommended for video content.
        </p>

        {/* Neural2 Voices */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold font-display flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-primary" />
            Neural2 Voices
          </h3>
          <p className="text-sm text-muted-foreground">
            Advanced neural voices with exceptional naturalness and clarity. Best for most video content.
          </p>
          
          <div className="rounded-lg border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold">Voice ID</th>
                  <th className="text-left py-3 px-4 font-semibold">Gender</th>
                  <th className="text-left py-3 px-4 font-semibold">Style</th>
                  <th className="text-left py-3 px-4 font-semibold">Best For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">en-US-Neural2-D</td>
                  <td className="py-3 px-4">Male</td>
                  <td className="py-3 px-4">Conversational</td>
                  <td className="py-3 px-4 text-muted-foreground">Casual content, vlogs</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">en-US-Neural2-F</td>
                  <td className="py-3 px-4">Female</td>
                  <td className="py-3 px-4">Conversational</td>
                  <td className="py-3 px-4 text-muted-foreground">General purpose, friendly</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">en-US-Neural2-A</td>
                  <td className="py-3 px-4">Male</td>
                  <td className="py-3 px-4">Professional</td>
                  <td className="py-3 px-4 text-muted-foreground">Educational, corporate</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">en-US-Neural2-C</td>
                  <td className="py-3 px-4">Female</td>
                  <td className="py-3 px-4">Warm</td>
                  <td className="py-3 px-4 text-muted-foreground">Storytelling, narration</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">en-US-Neural2-H</td>
                  <td className="py-3 px-4">Female</td>
                  <td className="py-3 px-4">Friendly</td>
                  <td className="py-3 px-4 text-muted-foreground">Social media, tutorials</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">en-US-Neural2-I</td>
                  <td className="py-3 px-4">Male</td>
                  <td className="py-3 px-4">Casual</td>
                  <td className="py-3 px-4 text-muted-foreground">Entertainment, gaming</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">en-US-Neural2-J</td>
                  <td className="py-3 px-4">Male</td>
                  <td className="py-3 px-4">Enthusiastic</td>
                  <td className="py-3 px-4 text-muted-foreground">
                    <Badge variant="outline" className="mr-2">Default</Badge>
                    High-energy content
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Journey Voices */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold font-display flex items-center gap-2">
            <Radio className="w-5 h-5 text-purple-500" />
            Journey Voices
          </h3>
          <p className="text-sm text-muted-foreground">
            Optimized for storytelling and long-form narration. Perfect for documentaries and narrative content.
          </p>
          
          <div className="rounded-lg border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold">Voice ID</th>
                  <th className="text-left py-3 px-4 font-semibold">Gender</th>
                  <th className="text-left py-3 px-4 font-semibold">Style</th>
                  <th className="text-left py-3 px-4 font-semibold">Best For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">en-US-Journey-D</td>
                  <td className="py-3 px-4">Male</td>
                  <td className="py-3 px-4">Narrator</td>
                  <td className="py-3 px-4 text-muted-foreground">Documentaries, audiobooks</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">en-US-Journey-F</td>
                  <td className="py-3 px-4">Female</td>
                  <td className="py-3 px-4">Narrator</td>
                  <td className="py-3 px-4 text-muted-foreground">Storytelling, podcasts</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Studio Voices */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold font-display flex items-center gap-2">
            <Mic className="w-5 h-5 text-blue-500" />
            Studio Voices
          </h3>
          <p className="text-sm text-muted-foreground">
            Professional studio-quality voices for corporate and commercial content.
          </p>
          
          <div className="rounded-lg border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold">Voice ID</th>
                  <th className="text-left py-3 px-4 font-semibold">Gender</th>
                  <th className="text-left py-3 px-4 font-semibold">Style</th>
                  <th className="text-left py-3 px-4 font-semibold">Best For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">en-US-Studio-M</td>
                  <td className="py-3 px-4">Male</td>
                  <td className="py-3 px-4">Professional</td>
                  <td className="py-3 px-4 text-muted-foreground">Corporate videos, commercials</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs">en-US-Studio-O</td>
                  <td className="py-3 px-4">Female</td>
                  <td className="py-3 px-4">Professional</td>
                  <td className="py-3 px-4 text-muted-foreground">Business presentations, ads</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Voice Parameters */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Voice Parameters</h2>
        <p className="text-muted-foreground">
          Customize voice characteristics with additional parameters for speaking rate and pitch.
        </p>
        
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left py-3 px-4 font-semibold">Parameter</th>
                <th className="text-left py-3 px-4 font-semibold">Type</th>
                <th className="text-left py-3 px-4 font-semibold">Range</th>
                <th className="text-left py-3 px-4 font-semibold">Default</th>
                <th className="text-left py-3 px-4 font-semibold">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="py-3 px-4 font-mono text-xs">voice</td>
                <td className="py-3 px-4">string</td>
                <td className="py-3 px-4 text-muted-foreground">Any Google TTS voice</td>
                <td className="py-3 px-4 font-mono text-xs">en-US-Neural2-J</td>
                <td className="py-3 px-4 text-muted-foreground">Voice identifier (e.g., &ldquo;en-US-Neural2-F&rdquo;)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-xs">speakingRate</td>
                <td className="py-3 px-4">number</td>
                <td className="py-3 px-4 text-muted-foreground">0.5 - 2.0</td>
                <td className="py-3 px-4 font-mono text-xs">0.95</td>
                <td className="py-3 px-4 text-muted-foreground">Speed multiplier (1.0 = normal speed)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-xs">pitch</td>
                <td className="py-3 px-4">number</td>
                <td className="py-3 px-4 text-muted-foreground">-20 - 20</td>
                <td className="py-3 px-4 font-mono text-xs">-1</td>
                <td className="py-3 px-4 text-muted-foreground">Pitch adjustment in semitones</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* API Usage Examples */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">API Usage Examples</h2>
        
        <div className="space-y-4">
          <h3 className="text-xl font-semibold font-display">Basic Voice Selection</h3>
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
    "voice": "en-US-Neural2-F"
  }'`}
              </pre>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold font-display">With Custom Speaking Rate</h3>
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
  "topic": "Quick tips for productivity",
  "voice": "en-US-Neural2-A",
  "speakingRate": 1.1,
  "pitch": 0
}`}
              </pre>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold font-display">Complete Example with All Options</h3>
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
  "topic": "The history of artificial intelligence",
  "title": "AI History Explained",
  "voice": "en-US-Journey-D",
  "speakingRate": 0.9,
  "pitch": -2,
  "enableCaptions": true,
  "captionStyle": "simple",
  "captionPosition": "bottom"
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Finding More Voices */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Finding More Voices</h2>
        <div className="rounded-lg border border-border bg-card p-6 space-y-4">
          <p className="text-muted-foreground">
            The API supports any Google Cloud Text-to-Speech voice. You can discover additional voices using the Google Cloud Console or by calling the TTS API&rsquo;s list voices endpoint.
          </p>
          <div className="space-y-2">
            <div className="text-sm font-semibold">Voice Naming Convention:</div>
            <div className="rounded bg-muted/50 p-3 font-mono text-xs">
              <pre className="text-foreground">language-region-family-gender</pre>
            </div>
            <p className="text-sm text-muted-foreground">
              Example: <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">en-US-Neural2-F</code> means English (US), Neural2 family, Female voice.
            </p>
          </div>
        </div>
      </div>

      {/* Best Practices */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Best Practices</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">Voice Selection</h4>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Use Neural2 voices for best quality</li>
              <li>Match voice gender/style to your content</li>
              <li>Test different voices for your audience</li>
            </ul>
          </div>
          
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">Speaking Rate</h4>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>0.9-1.0: Slower, more deliberate</li>
              <li>1.0: Normal speed (default)</li>
              <li>1.1-1.2: Faster, energetic</li>
              <li>Avoid extremes (&lt;0.8 or &gt;1.5)</li>
            </ul>
          </div>
          
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">Pitch Adjustment</h4>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Use sparingly for subtle changes</li>
              <li>Negative values: Lower pitch</li>
              <li>Positive values: Higher pitch</li>
              <li>Range: -20 to +20 semitones</li>
            </ul>
          </div>
          
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">Content Matching</h4>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Journey voices for long-form content</li>
              <li>Studio voices for professional content</li>
              <li>Neural2 for general-purpose videos</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Related Documentation</h2>
        <div className="grid gap-4">
          <Link href="/docs/templates" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Caption Templates</h4>
              <p className="text-sm text-muted-foreground">Learn about caption styles and how to customize them</p>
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
