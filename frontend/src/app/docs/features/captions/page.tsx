import React from 'react';
import Link from 'next/link';
import { Captions, Palette, Type, Video, Sparkles, Music2, Zap, FileText } from '@/components/ui/icons';

export default function CaptionsPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Captions className="w-10 h-10 text-primary" />
          <h1 className="text-4xl font-bold font-display tracking-tight">Captions & Subtitles</h1>
        </div>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Generate TikTok-style karaoke captions with word-by-word highlighting, animations, and emoji support. 
          Captions are burned directly into your videos using FFmpeg for permanent, high-quality text overlays.
        </p>
      </div>

      {/* Supported Formats */}
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold font-display">Supported Caption Formats</h2>
        </div>
        
        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="p-4 space-y-4">
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <h3 className="font-semibold mb-2">ASS (Advanced SubStation Alpha)</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Primary format used for all caption generation. Supports advanced styling, animations, 
                  karaoke effects, and precise timing control.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-success" />
                    <span>Word-by-word karaoke highlighting</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-success" />
                    <span>Custom fonts, colors, and sizes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-success" />
                    <span>Bounce and scale animations</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-success" />
                    <span>Emoji support with animations</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-success" />
                    <span>Precise timing synchronization with TTS</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">
            <strong>Note:</strong> Captions are always burned into the video during rendering. 
            The ASS file is generated temporarily and then embedded into the final MP4 using FFmpeg&rsquo;s 
            <code className="mx-1 px-1.5 py-0.5 rounded bg-muted font-mono text-xs">ass</code> filter.
          </p>
        </div>
      </div>

      {/* Caption Styles */}
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold font-display">Caption Styles</h2>
        </div>
        
        <div className="grid gap-4">
          <div className="p-5 rounded-lg border border-border bg-card">
            <div className="flex items-start gap-3 mb-3">
              <Music2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold mb-1">Karaoke</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  TikTok-style word-by-word highlighting. Words change from white to yellow as they&rsquo;re spoken, 
                  synchronized with TTS timing for perfect accuracy.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 rounded text-xs font-mono bg-muted">style: &rsquo;karaoke&rsquo;</span>
                  <span className="px-2 py-1 rounded text-xs bg-primary/10 text-primary">Default</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-lg border border-border bg-card">
            <div className="flex items-start gap-3 mb-3">
              <Zap className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold mb-1">Bounce</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Words scale up and bounce in as they appear. Previous words stay highlighted, 
                  creating a dynamic, energetic feel.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 rounded text-xs font-mono bg-muted">style: &rsquo;bounce&rsquo;</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-lg border border-border bg-card">
            <div className="flex items-start gap-3 mb-3">
              <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold mb-1">Emoji</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Context-aware emoji insertion with karaoke highlighting. Emojis are automatically 
                  added based on content (🤖 for AI, 🚀 for speed, 💡 for ideas, etc.) with pop animations.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 rounded text-xs font-mono bg-muted">style: &rsquo;emoji&rsquo;</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-lg border border-border bg-card">
            <div className="flex items-start gap-3 mb-3">
              <FileText className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold mb-1">Simple</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Clean, static captions without animations. Best for accessibility or when you want 
                  minimal visual distraction.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 rounded text-xs font-mono bg-muted">style: &rsquo;simple&rsquo;</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Styling Options */}
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Palette className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold font-display">Styling Options</h2>
        </div>

        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/30" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
              <div className="w-3 h-3 rounded-full bg-green-500/30" />
            </div>
            <span className="text-xs text-muted-foreground font-medium font-mono">CaptionOptions Interface</span>
          </div>
          <div className="p-4 font-mono text-sm">
            <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`interface CaptionOptions {
  style: 'karaoke' | 'bounce' | 'emoji' | 'simple';
  
  // Typography
  fontSize?: number;           // Default: 52
  fontName?: string;            // Default: 'Arial Black'
  
  // Colors (ASS format: &HAABBGGRR)
  primaryColor?: string;        // Default: '&H00FFFFFF' (white)
  highlightColor?: string;      // Default: '&H0000FFFF' (yellow)
  outlineColor?: string;        // Default: '&H00000000' (black)
  backgroundColor?: string;      // Default: '&H80000000' (semi-transparent black)
  
  // Layout
  position?: 'bottom' | 'center' | 'top';  // Default: 'center'
  maxWordsPerLine?: number;     // Default: 3
  
  // Effects
  enableEmojis?: boolean;       // Default: true
  bounceEffect?: boolean;       // Default: true
}`}
            </pre>
          </div>
        </div>

        {/* Color Format */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Color Format</h3>
          <p className="text-sm text-muted-foreground">
            Colors use ASS format: <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">&HAABBGGRR</code>
          </p>
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="space-y-2 text-sm font-mono">
              <div className="flex items-center gap-3">
                <div className="w-16 h-8 rounded border border-border bg-white" />
                <span>&H00FFFFFF</span>
                <span className="text-muted-foreground">White (default text)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-16 h-8 rounded border border-border bg-yellow-400" />
                <span>&H0000FFFF</span>
                <span className="text-muted-foreground">Yellow (highlight)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-16 h-8 rounded border border-border bg-black" />
                <span>&H00000000</span>
                <span className="text-muted-foreground">Black (outline)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-16 h-8 rounded border border-border bg-black/50" />
                <span>&H80000000</span>
                <span className="text-muted-foreground">Semi-transparent black (background)</span>
              </div>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Format: <code className="px-1 py-0.5 rounded bg-muted">&H</code> + Alpha (AA) + Blue (BB) + Green (GG) + Red (RR) in hexadecimal
            </p>
          </div>
        </div>

        {/* Font Options */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Type className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold">Font Configuration</h3>
          </div>
          <div className="grid gap-3">
            <div className="p-4 rounded-lg border border-border bg-card">
              <div className="font-semibold mb-1">Font Size</div>
              <p className="text-sm text-muted-foreground">
                Default: <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">52</code> pixels.
                Optimized for vertical video (1080x1920). Adjust based on your video resolution.
              </p>
            </div>
            <div className="p-4 rounded-lg border border-border bg-card">
              <div className="font-semibold mb-1">Font Family</div>
              <p className="text-sm text-muted-foreground">
                Default: <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">Arial Black</code>.
                Must be installed on the system running FFmpeg. Common options: Arial, Helvetica, 
                Impact, Roboto, Montserrat.
              </p>
            </div>
          </div>
        </div>

        {/* Position Options */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold">Position & Layout</h3>
          </div>
          <div className="grid gap-3">
            <div className="p-4 rounded-lg border border-border bg-card">
              <div className="font-semibold mb-2">Vertical Position</div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span><code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">&rsquo;top&rsquo;</code></span>
                  <span className="text-muted-foreground">Y: 100px</span>
                </div>
                <div className="flex items-center justify-between">
                  <span><code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">&rsquo;center&rsquo;</code></span>
                  <span className="text-muted-foreground">Y: 540px (default)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span><code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">&rsquo;bottom&rsquo;</code></span>
                  <span className="text-muted-foreground">Y: 900px</span>
                </div>
              </div>
            </div>
            <div className="p-4 rounded-lg border border-border bg-card">
              <div className="font-semibold mb-1">Words Per Line</div>
              <p className="text-sm text-muted-foreground">
                Default: <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">3</code> words.
                Fewer words = faster updates and more dynamic feel. More words = more readable but slower pacing.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* How Captions Are Burned */}
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Video className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold font-display">How Captions Are Burned Into Video</h2>
        </div>

        <div className="space-y-4">
          <p className="text-muted-foreground">
            Captions are permanently embedded into your video during the rendering process using FFmpeg. 
            This ensures they&rsquo;re always visible and don&rsquo;t require external subtitle files.
          </p>

          <div className="rounded-lg border border-border bg-card p-6">
            <h3 className="font-semibold mb-4">Rendering Pipeline</h3>
            <ol className="space-y-4">
              <li className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                  1
                </div>
                <div className="flex-1">
                  <div className="font-semibold mb-1">Generate ASS File</div>
                  <p className="text-sm text-muted-foreground">
                    Caption service generates an ASS subtitle file with precise timing, styling, and animations 
                    based on TTS word timings for perfect synchronization.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                  2
                </div>
                <div className="flex-1">
                  <div className="font-semibold mb-1">Render Video with Audio</div>
                  <p className="text-sm text-muted-foreground">
                    FFmpeg combines all media assets (images/videos) with the generated audio track.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                  3
                </div>
                <div className="flex-1">
                  <div className="font-semibold mb-1">Burn Captions</div>
                  <p className="text-sm text-muted-foreground">
                    FFmpeg applies the ASS file using the <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">ass</code> video filter, 
                    rendering all text, colors, animations, and effects directly into the video frames.
                  </p>
                  <div className="mt-2 p-3 rounded bg-muted/50 font-mono text-xs">
                    <div className="text-muted-foreground mb-1">FFmpeg Command:</div>
                    <div className="text-foreground">-vf &ldquo;ass=&rsquo;captions.ass&rsquo;&rdquo;</div>
                  </div>
                </div>
              </li>
              <li className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                  4
                </div>
                <div className="flex-1">
                  <div className="font-semibold mb-1">Final Video</div>
                  <p className="text-sm text-muted-foreground">
                    Output is a single MP4 file with captions permanently embedded. No external subtitle files needed.
                  </p>
                </div>
              </li>
            </ol>
          </div>

          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <h4 className="font-semibold mb-2 text-sm">Fallback Mechanism</h4>
            <p className="text-sm text-muted-foreground">
              If the <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">ass</code> filter fails, 
              FFmpeg automatically falls back to the <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">subtitles</code> filter, 
              which provides basic subtitle rendering but may lose some advanced styling.
            </p>
          </div>
        </div>
      </div>

      {/* Timing Synchronization */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Timing Synchronization</h2>
        
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Captions are synchronized with TTS audio using precise word-level timings for perfect accuracy.
          </p>

          <div className="grid gap-4">
            <div className="p-4 rounded-lg border border-border bg-card">
              <div className="font-semibold mb-2">TTS Word Timings</div>
              <p className="text-sm text-muted-foreground mb-3">
                When available, captions use exact word timings from the TTS service, ensuring each word 
                highlights at the exact moment it&rsquo;s spoken.
              </p>
              <div className="p-3 rounded bg-muted/50 font-mono text-xs">
                <div className="text-muted-foreground mb-1">WordTiming format:</div>
                <div className="text-foreground">{`{ word: "hello", startTime: 0.5, endTime: 0.8 }`}</div>
              </div>
            </div>

            <div className="p-4 rounded-lg border border-border bg-card">
              <div className="font-semibold mb-2">Character-Based Estimation</div>
              <p className="text-sm text-muted-foreground">
                If TTS timings aren&rsquo;t available, captions use character-weighted timing that accounts for 
                punctuation pauses, number expansion, and word complexity to estimate accurate timing.
              </p>
            </div>

            <div className="p-4 rounded-lg border border-border bg-card">
              <div className="font-semibold mb-2">No Overlap Guarantee</div>
              <p className="text-sm text-muted-foreground">
                Caption lines are guaranteed to never overlap. Each line ends exactly when the next begins, 
                preventing visual conflicts and ensuring smooth transitions.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* API Usage */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">API Usage</h2>
        
        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/30" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
              <div className="w-3 h-3 rounded-full bg-green-500/30" />
            </div>
            <span className="text-xs text-muted-foreground font-medium font-mono">POST /api/v1/pipeline</span>
          </div>
          <div className="p-4 font-mono text-sm">
            <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`{
  "script": "...",
  "enableCaptions": true,
  "captionStyle": "karaoke",
  "captionOptions": {
    "fontSize": 52,
    "fontName": "Arial Black",
    "primaryColor": "&H00FFFFFF",
    "highlightColor": "&H0000FFFF",
    "position": "center",
    "maxWordsPerLine": 3
  }
}`}
            </pre>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <h4 className="font-semibold mb-2 text-sm">Available Styles</h4>
          <div className="flex flex-wrap gap-2">
            <code className="px-2 py-1 rounded bg-muted text-xs">&rsquo;karaoke&rsquo;</code>
            <code className="px-2 py-1 rounded bg-muted text-xs">&rsquo;bounce&rsquo;</code>
            <code className="px-2 py-1 rounded bg-muted text-xs">&rsquo;emoji&rsquo;</code>
            <code className="px-2 py-1 rounded bg-muted text-xs">&rsquo;simple&rsquo;</code>
          </div>
        </div>
      </div>

      {/* Technical Details */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Technical Details</h2>
        
        <div className="grid gap-4">
          <div className="p-4 rounded-lg border border-border bg-card">
            <div className="font-semibold mb-2">Video Resolution</div>
            <p className="text-sm text-muted-foreground">
              Captions are optimized for vertical video: <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">1080x1920</code> (9:16 aspect ratio).
              Position values are calculated based on this resolution.
            </p>
          </div>

          <div className="p-4 rounded-lg border border-border bg-card">
            <div className="font-semibold mb-2">ASS Format Version</div>
            <p className="text-sm text-muted-foreground">
              Uses ASS v4.00+ format with <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">Collisions: Reverse</code> 
              to ensure newer captions replace older ones without overlap.
            </p>
          </div>

          <div className="p-4 rounded-lg border border-border bg-card">
            <div className="font-semibold mb-2">Karaoke Timing</div>
            <p className="text-sm text-muted-foreground">
              Uses ASS <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">\kf</code> tags for fill timing, 
              converting word durations to centiseconds with a minimum of 10cs for visibility.
            </p>
          </div>

          <div className="p-4 rounded-lg border border-border bg-card">
            <div className="font-semibold mb-2">Emoji Detection</div>
              <p className="text-sm text-muted-foreground">
              Emojis are detected using Unicode emoji properties and preserved as separate tokens. 
              Context-aware emoji insertion only adds emojis when there&rsquo;s a strong semantic match 
              (e.g., 🤖 for &ldquo;AI&rdquo;, 🚀 for &ldquo;speed&rdquo;).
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
              <p className="text-sm text-muted-foreground">Generate videos with custom captions</p>
            </div>
          </Link>
          <Link href="/docs/features/mcp" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">MCP Integration</h4>
              <p className="text-sm text-muted-foreground">Use captions via Model Context Protocol</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
