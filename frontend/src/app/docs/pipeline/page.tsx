import React from 'react';
import Link from 'next/link';
import { 
  FileText, 
  Volume2, 
  Image, 
  Video, 
  Upload, 
  CheckCircle2, 
  ArrowRight,
  Clock,
  Zap,
  Layers
} from '@/components/ui/icons';

export default function PipelinePage() {
  const phases = [
    {
      id: 'script',
      title: 'Script Generation',
      icon: FileText,
      description: 'AI generates a structured script with scenes, narration, and visual descriptions',
      service: 'Perplexity AI',
      duration: '~5-15s',
      details: [
        'Input: Topic or prompt from user',
        'Output: Parsed script with scenes, narration text, and visual descriptions',
        'Each scene includes: text, duration, visual description, and Pexels search query',
        'Script is structured for video production with timing information'
      ],
      code: `const scriptResult = await perplexityService.generateScript(input.topic);
// Returns: ParsedScript with scenes array`
    },
    {
      id: 'audio',
      title: 'Audio Generation',
      icon: Volume2,
      description: 'Text-to-speech converts narration into voiceover with word-level timings',
      service: 'Google Cloud TTS',
      duration: '~3-10s',
      details: [
        'Extracts clean narration text (removes visual tags, timestamps)',
        'Generates audio with selected voice, speaking rate, and pitch',
        'Returns word-level timings for precise caption synchronization',
        'Audio duration is measured and used to adjust scene durations'
      ],
      code: `const narrationText = extractNarrationText(script.fullText);
const audioResult = await ttsService.generateAudio(narrationText, {
  voice: input.voice,
  speakingRate: input.speakingRate,
  pitch: input.pitch
});
// Returns: AudioAsset with localPath, duration, wordTimings`
    },
    {
      id: 'media',
      title: 'Media Asset Fetching',
      icon: Image,
      description: 'Fetches images and videos for each scene using AI generation and stock footage',
      service: 'Pollinations AI + Pexels',
      duration: '~10-60s',
      details: [
        'Alternates between AI-generated images and stock videos for variety',
        'AI images: Generated via Pollinations (6 providers race) or single provider',
        'Stock videos: Fetched from Pexels using scene-specific queries',
        'Scene durations are adjusted to match actual audio duration',
        'Media assets are cached to avoid regenerating identical images'
      ],
      code: `const mediaAssets = await fetchMediaAssets(script, audio.duration, {
  imageRacing: true,  // Race 6 providers for fastest result
  imageCache: true    // Cache generated images
});
// Returns: MediaAsset[] with localPath, duration, source`
    },
    {
      id: 'captions',
      title: 'Caption Generation',
      icon: Layers,
      description: 'Generates synchronized captions overlay using word timings from TTS',
      service: 'FFmpeg + Subtitle Generation',
      duration: '~2-5s',
      optional: true,
      details: [
        'Uses exact narration text sent to TTS for perfect sync',
        'Word timings from TTS ensure accurate caption timing',
        'Supports multiple styles: karaoke, classic, modern',
        'Position options: center, bottom, top',
        'Generated as SRT file then burned into video'
      ],
      code: `if (input.enableCaptions) {
  const captionResult = await captionService.generateCaptionsFromText(
    narrationText,
    audio.duration,
    { style: 'karaoke', position: 'center' },
    audio.wordTimings  // Precise timing from TTS
  );
}`
    },
    {
      id: 'render',
      title: 'Video Rendering',
      icon: Video,
      description: 'FFmpeg combines all assets into final video with transitions and effects',
      service: 'FFmpeg',
      duration: '~5-30s',
      details: [
        'Combines media assets (images/videos) with audio track',
        'Applies transitions between scenes (fade, cut)',
        'Burns captions into video if enabled',
        'Ensures clips cover full audio duration (extends if needed)',
        'Output: MP4 file ready for upload'
      ],
      code: `const renderInput = buildRenderInput(script, mediaAssets, audio, input, captionsPath);
const renderResult = await ffmpegService.renderVideo(renderInput);
// Returns: RenderedVideo with videoPath, duration, fileSize`
    },
    {
      id: 'upload',
      title: 'Upload & Distribution',
      icon: Upload,
      description: 'Optional uploads to S3 and YouTube with logging',
      service: 'AWS S3 + YouTube API',
      duration: '~10-120s',
      optional: true,
      details: [
        'S3 Upload: Permanent cloud storage with public URLs',
        'YouTube Upload: Direct upload to YouTube Shorts',
        'Sheets Logging: Tracks costs, metrics, and errors',
        'All uploads are optional and can be skipped'
      ],
      code: `// S3 Upload (if enabled)
if (s3Service.isEnabled()) {
  await s3Service.uploadVideo(renderedVideo.videoPath, {
    userId: input.userId,
    metadata: { topic, title, duration }
  });
}

// YouTube Upload (if enabled)
if (input.uploadToYouTube !== false) {
  await youtubeService.uploadVideo({
    videoPath: renderedVideo.videoPath,
    title, description, tags,
    privacyStatus: 'private',
    shorts: true
  });
}`
    }
  ];

  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Zap className="w-10 h-10 text-primary" />
          <h1 className="text-4xl font-bold font-display tracking-tight">Pipeline Workflow</h1>
        </div>
        <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl">
          Understand how videos are generated from script to final output. The pipeline orchestrates multiple services 
          to create professional videos automatically.
        </p>
      </div>

      {/* Overview Diagram */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Workflow Overview</h2>
        
        <div className="rounded-lg border border-border bg-card p-8 overflow-x-auto">
          {/* Visual Flow Diagram */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 min-w-max">
            {phases.map((phase, index) => (
              <React.Fragment key={phase.id}>
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary border-2 border-primary/20">
                    <phase.icon className="w-8 h-8" />
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-sm">{phase.title}</div>
                    <div className="text-xs text-muted-foreground mt-1">{phase.service}</div>
                  </div>
                </div>
                {index < phases.length - 1 && (
                  <ArrowRight className="w-6 h-6 text-muted-foreground shrink-0 hidden md:block" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Mermaid-like Text Flow */}
        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/30" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
              <div className="w-3 h-3 rounded-full bg-green-500/30" />
            </div>
            <span className="text-xs text-muted-foreground font-medium font-mono">Pipeline Flow</span>
          </div>
          <div className="p-6 font-mono text-sm">
            <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`Topic Input
    │
    ▼
┌─────────────────┐
│ Script Gen      │ → Perplexity AI generates structured script
│ (5-15s)         │   with scenes, narration, visual descriptions
└─────────────────┘
    │
    ▼
┌─────────────────┐
│ Audio Gen       │ → Google TTS creates voiceover with
│ (3-10s)         │   word-level timings for captions
└─────────────────┘
    │
    ▼
┌─────────────────┐
│ Media Fetch     │ → Pollinations (AI images) + Pexels (videos)
│ (10-60s)        │   Fetches media for each scene
└─────────────────┘
    │
    ▼
┌─────────────────┐
│ Captions        │ → (Optional) Generates synchronized captions
│ (2-5s)          │   using TTS word timings
└─────────────────┘
    │
    ▼
┌─────────────────┐
│ FFmpeg Render   │ → Combines all assets into final video
│ (5-30s)         │   with transitions and effects
└─────────────────┘
    │
    ▼
┌─────────────────┐
│ Upload          │ → (Optional) S3 + YouTube upload
│ (10-120s)       │   with logging and metrics
└─────────────────┘
    │
    ▼
Video Output`}
            </pre>
          </div>
        </div>
      </div>

      {/* Detailed Phase Breakdown */}
      <div className="space-y-8">
        <h2 className="text-2xl font-bold font-display">Phase Details</h2>
        
        {phases.map((phase, index) => (
          <div key={phase.id} className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                <span className="font-bold text-lg">{index + 1}</span>
              </div>
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-3">
                  <phase.icon className="w-6 h-6 text-primary" />
                  <h3 className="text-xl font-bold font-display">{phase.title}</h3>
                  {phase.optional && (
                    <span className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground">Optional</span>
                  )}
                </div>
                <p className="text-muted-foreground">{phase.description}</p>
                
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4" />
                    <span>{phase.service}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{phase.duration}</span>
                  </div>
                </div>

                <div className="grid gap-2 mt-4">
                  {phase.details.map((detail, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{detail}</span>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg border border-border bg-muted/30 overflow-hidden mt-4">
                  <div className="flex items-center gap-3 px-4 py-2 border-b border-border/50 bg-muted/50">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-500/30" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                      <div className="w-3 h-3 rounded-full bg-green-500/30" />
                    </div>
                    <span className="text-xs text-muted-foreground font-medium font-mono">Code Example</span>
                  </div>
                  <div className="p-4 font-mono text-xs">
                    <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">{phase.code}</pre>
                  </div>
                </div>
              </div>
            </div>
            
            {index < phases.length - 1 && (
              <div className="flex justify-center py-2">
                <ArrowRight className="w-6 h-6 text-muted-foreground" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Key Concepts */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Key Concepts</h2>
        
        <div className="grid gap-4">
          <div className="p-4 rounded-lg border border-border bg-card">
            <h4 className="font-semibold mb-2">Duration Synchronization</h4>
            <p className="text-sm text-muted-foreground">
              Scene durations are automatically adjusted to match the actual audio duration. If the audio is longer 
              than expected, scenes are scaled proportionally. Media clips are extended or scaled to ensure full 
              coverage of the audio track.
            </p>
          </div>
          
          <div className="p-4 rounded-lg border border-border bg-card">
            <h4 className="font-semibold mb-2">Media Strategy</h4>
            <p className="text-sm text-muted-foreground">
              The pipeline alternates between AI-generated images and stock videos for visual variety. AI images 
              are preferred for relevance, while stock videos add motion. The system avoids generic fallbacks and 
              prioritizes topic-relevant content.
            </p>
          </div>
          
          <div className="p-4 rounded-lg border border-border bg-card">
            <h4 className="font-semibold mb-2">Caption Synchronization</h4>
            <p className="text-sm text-muted-foreground">
              Captions use the exact same narration text sent to TTS, along with word-level timings returned by 
              Google Cloud TTS. This ensures perfect synchronization between audio and captions, even with 
              variable speaking rates.
            </p>
          </div>
          
          <div className="p-4 rounded-lg border border-border bg-card">
            <h4 className="font-semibold mb-2">Error Handling</h4>
            <p className="text-sm text-muted-foreground">
              The pipeline tracks errors at each phase. Recoverable errors (like caption generation failures) 
              allow the pipeline to continue, while critical errors (like script generation failures) stop the 
              pipeline. All errors are logged and returned in the final output.
            </p>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Performance Metrics</h2>
        
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left py-3 px-4 font-semibold">Phase</th>
                <th className="text-left py-3 px-4 font-semibold">Typical Duration</th>
                <th className="text-left py-3 px-4 font-semibold">Bottleneck</th>
                <th className="text-left py-3 px-4 font-semibold">Optimization</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="py-3 px-4 font-medium">Script Generation</td>
                <td className="py-3 px-4">5-15s</td>
                <td className="py-3 px-4 text-muted-foreground">API latency</td>
                <td className="py-3 px-4 text-muted-foreground">Caching, streaming</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">Audio Generation</td>
                <td className="py-3 px-4">3-10s</td>
                <td className="py-3 px-4 text-muted-foreground">TTS processing</td>
                <td className="py-3 px-4 text-muted-foreground">Voice selection</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">Media Fetching</td>
                <td className="py-3 px-4">10-60s</td>
                <td className="py-3 px-4 text-muted-foreground">Image generation</td>
                <td className="py-3 px-4 text-muted-foreground">Image racing, caching</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">Video Rendering</td>
                <td className="py-3 px-4">5-30s</td>
                <td className="py-3 px-4 text-muted-foreground">FFmpeg processing</td>
                <td className="py-3 px-4 text-muted-foreground">Hardware acceleration</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">Upload</td>
                <td className="py-3 px-4">10-120s</td>
                <td className="py-3 px-4 text-muted-foreground">Network bandwidth</td>
                <td className="py-3 px-4 text-muted-foreground">Async upload, compression</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div className="rounded-lg border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold">Total Pipeline Time</div>
              <div className="text-sm text-muted-foreground">End-to-end video generation</div>
            </div>
            <div className="text-2xl font-bold font-mono">30-240s</div>
          </div>
          <div className="mt-4 pt-4 border-t border-border text-sm text-muted-foreground">
            Typical duration for a 30-60 second video. Times vary based on video length, 
            number of scenes, and enabled features (captions, uploads).
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Next Steps</h2>
        <div className="grid gap-4">
          <Link href="/docs/api/video" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors group">
            <div>
              <h4 className="font-semibold font-display mb-1 group-hover:text-primary transition-colors">Video Generation API</h4>
              <p className="text-sm text-muted-foreground">Learn how to use the pipeline API to generate videos</p>
            </div>
          </Link>
          <Link href="/docs/features/captions" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors group">
            <div>
              <h4 className="font-semibold font-display mb-1 group-hover:text-primary transition-colors">Captions & Styles</h4>
              <p className="text-sm text-muted-foreground">Configure caption styles and positioning</p>
            </div>
          </Link>
          <Link href="/docs/guides/best-practices" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors group">
            <div>
              <h4 className="font-semibold font-display mb-1 group-hover:text-primary transition-colors">Best Practices</h4>
              <p className="text-sm text-muted-foreground">Optimize your video generation workflow</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
