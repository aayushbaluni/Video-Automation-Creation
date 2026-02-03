import React from 'react';
import Link from 'next/link';
import { Code2 } from '@/components/ui/icons';

export default function FrontendIntegrationPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Code2 className="w-10 h-10 text-primary" />
          <h1 className="text-4xl font-bold font-display tracking-tight">Frontend Integration</h1>
        </div>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Complete examples for integrating VideoAI into React, Vue, and vanilla JavaScript applications.
        </p>
      </div>

      {/* React Integration */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">React Integration</h2>
        
        <div className="space-y-4">
          <h3 className="text-xl font-semibold font-display">Custom Hook</h3>
          <p className="text-muted-foreground">
            Create a reusable hook for video generation with automatic polling:
          </p>
          
          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/30" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                <div className="w-3 h-3 rounded-full bg-green-500/30" />
              </div>
              <span className="text-xs text-muted-foreground font-medium font-mono">useVideoGeneration.ts</span>
            </div>
            <div className="p-4 font-mono text-sm overflow-x-auto">
              <pre className="text-foreground whitespace-pre-wrap">
{`import { useState } from 'react';

interface VideoOptions {
  topic: string;
  voice?: string;
  enableCaptions?: boolean;
  captionStyle?: 'karaoke' | 'bounce' | 'emoji' | 'simple';
}

interface Progress {
  percent: number;
  step: number;
  totalSteps: number;
  currentStep: string;
  message: string;
}

export function useVideoGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateVideo = async (options: VideoOptions) => {
    setIsGenerating(true);
    setError(null);
    setProgress({
      percent: 0,
      step: 0,
      totalSteps: 5,
      currentStep: 'Starting',
      message: 'Initializing...'
    });

    try {
      // Start generation
      const response = await fetch('/api/v1/pipeline/generate', {
        method: 'POST',
        headers: {
          'Authorization': \`Bearer \${getToken()}\`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(options)
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.error);

      const jobId = data.data.jobId;

      // Poll for completion
      return await pollStatus(jobId);
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setIsGenerating(false);
    }
  };

  const pollStatus = async (jobId: string) => {
    while (true) {
      const response = await fetch(\`/api/v1/pipeline/status/\${jobId}\`, {
        headers: {
          'Authorization': \`Bearer \${getToken()}\`
        }
      });

      const data = await response.json();
      const status = data.data;

      setProgress(status.progress);

      if (status.status === 'completed') {
        return status.result;
      }

      if (status.status === 'failed') {
        throw new Error(status.error?.message || 'Generation failed');
      }

      // Wait before next poll
      const interval = status.polling?.recommended || 3000;
      await new Promise(resolve => setTimeout(resolve, interval));
    }
  };

  return { generateVideo, isGenerating, progress, error };
}

function getToken() {
  return localStorage.getItem('accessToken');
}`}
              </pre>
            </div>
          </div>
        </div>

        {/* React Component */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold font-display">Component Example</h3>
          
          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/30" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                <div className="w-3 h-3 rounded-full bg-green-500/30" />
              </div>
              <span className="text-xs text-muted-foreground font-medium font-mono">VideoGenerator.tsx</span>
            </div>
            <div className="p-4 font-mono text-sm overflow-x-auto">
              <pre className="text-foreground whitespace-pre-wrap">
{`import { useState } from 'react';
import { useVideoGeneration } from './useVideoGeneration';

export function VideoGenerator() {
  const [topic, setTopic] = useState('');
  const { generateVideo, isGenerating, progress, error } = useVideoGeneration();
  const [result, setResult] = useState(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const videoResult = await generateVideo({
        topic,
        voice: 'en-US-Neural2-J',
        enableCaptions: true,
        captionStyle: 'karaoke'
      });
      
      setResult(videoResult);
    } catch (err) {
      console.error('Generation failed:', err);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Enter video topic..."
          className="w-full px-4 py-2 rounded-lg border"
          disabled={isGenerating}
        />
        
        <button
          type="submit"
          disabled={isGenerating || !topic}
          className="px-6 py-3 bg-primary text-white rounded-lg"
        >
          {isGenerating ? 'Generating...' : 'Generate Video'}
        </button>
      </form>

      {progress && (
        <div className="space-y-2">
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all"
              style={{ width: \`\${progress.percent}%\` }}
            />
          </div>
          <p className="text-sm text-muted-foreground">
            {progress.currentStep} - {progress.message}
          </p>
          <p className="text-sm font-semibold">{progress.percent}%</p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-lg">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <h3 className="font-semibold">Video Generated!</h3>
          <video controls className="w-full rounded-lg">
            <source src={result.videoUrl} type="video/mp4" />
          </video>
        </div>
      )}
    </div>
  );
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Vue Integration */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Vue 3 Integration</h2>
        
        <div className="space-y-4">
          <h3 className="text-xl font-semibold font-display">Composable</h3>
          
          <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/30" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                <div className="w-3 h-3 rounded-full bg-green-500/30" />
              </div>
              <span className="text-xs text-muted-foreground font-medium font-mono">useVideoGeneration.ts</span>
            </div>
            <div className="p-4 font-mono text-sm overflow-x-auto">
              <pre className="text-foreground whitespace-pre-wrap">
{`import { ref } from 'vue';

export function useVideoGeneration() {
  const isGenerating = ref(false);
  const progress = ref(null);
  const error = ref(null);
  const result = ref(null);

  async function generateVideo(options) {
    isGenerating.value = true;
    error.value = null;
    progress.value = {
      percent: 0,
      step: 0,
      totalSteps: 5,
      currentStep: 'Starting',
      message: 'Initializing...'
    };

    try {
      const response = await fetch('/api/v1/pipeline/generate', {
        method: 'POST',
        headers: {
          'Authorization': \`Bearer \${getToken()}\`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(options)
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.error);

      result.value = await pollStatus(data.data.jobId);
      return result.value;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      isGenerating.value = false;
    }
  }

  async function pollStatus(jobId) {
    while (true) {
      const response = await fetch(\`/api/v1/pipeline/status/\${jobId}\`, {
        headers: { 'Authorization': \`Bearer \${getToken()}\` }
      });

      const data = await response.json();
      const status = data.data;

      progress.value = status.progress;

      if (status.status === 'completed') return status.result;
      if (status.status === 'failed') {
        throw new Error(status.error?.message);
      }

      await new Promise(resolve =>
        setTimeout(resolve, status.polling?.recommended || 3000)
      );
    }
  }

  return {
    generateVideo,
    isGenerating,
    progress,
    error,
    result
  };
}

function getToken() {
  return localStorage.getItem('accessToken');
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* JavaScript (Vanilla) */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Vanilla JavaScript</h2>
        
        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/30" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
              <div className="w-3 h-3 rounded-full bg-green-500/30" />
            </div>
            <span className="text-xs text-muted-foreground font-medium font-mono">videoGenerator.js</span>
          </div>
          <div className="p-4 font-mono text-sm overflow-x-auto">
            <pre className="text-foreground whitespace-pre-wrap">
{`class VideoGenerator {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api.videoai.com/v1';
  }

  async generateVideo(options) {
    const response = await fetch(\`\${this.baseUrl}/pipeline/generate\`, {
      method: 'POST',
      headers: {
        'X-API-Key': this.apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(options)
    });

    const data = await response.json();
    if (!data.success) throw new Error(data.error);

    return await this.pollStatus(data.data.jobId);
  }

  async pollStatus(jobId, onProgress) {
    while (true) {
      const response = await fetch(
        \`\${this.baseUrl}/pipeline/status/\${jobId}\`,
        {
          headers: { 'X-API-Key': this.apiKey }
        }
      );

      const data = await response.json();
      const status = data.data;

      if (onProgress) {
        onProgress(status.progress);
      }

      if (status.status === 'completed') {
        return status.result;
      }

      if (status.status === 'failed') {
        throw new Error(status.error?.message || 'Failed');
      }

      await new Promise(resolve =>
        setTimeout(resolve, status.polling?.recommended || 3000)
      );
    }
  }
}

// Usage
const generator = new VideoGenerator('your-api-key');

generator.generateVideo({
  topic: '5 amazing space facts',
  voice: 'en-US-Neural2-J',
  enableCaptions: true
}).then(result => {
  console.log('Video generated:', result);
  document.getElementById('video').src = result.videoUrl;
}).catch(err => {
  console.error('Error:', err);
});`}
            </pre>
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
              <p className="text-sm text-muted-foreground">Full API reference and parameters</p>
            </div>
          </Link>
          <Link href="/docs/api/auth" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Authentication</h4>
              <p className="text-sm text-muted-foreground">JWT tokens and API keys setup</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
