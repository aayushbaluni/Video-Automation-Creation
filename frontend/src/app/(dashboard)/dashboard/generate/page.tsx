'use client';

import React, { useState, useRef } from 'react';
import { 
  CheckCircle2, Download, ExternalLink, Loader2, 
  Timer, Play, Layers, Zap, Cloud, Copy, Check, Youtube 
} from '@/components/ui/icons';
import { 
  Card, CardContent, CardHeader, CardTitle, Button, Badge 
} from '@/components/ui';
import { WizardGenerator } from '@/components/features/wizard-generator';
import { formatCurrency, formatDuration, formatMs } from '@/lib/utils';
import type { PipelineResult } from '@/types/api';

export default function GenerateVideoPage() {
  const [result, setResult] = useState<PipelineResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSuccess = (data: PipelineResult) => {
    setResult(data);
    setError(null);
  };

  const handleError = (msg: string) => {
    setError(msg);
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  // Success View Logic
  const videoUrl = result?.video.publicUrl || result?.storage?.url;
  const metrics = result?.metrics;
  
  const handleCopyLink = async () => {
    if (videoUrl) {
      await navigator.clipboard.writeText(videoUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (result) {
    return (
      <div className="max-w-5xl mx-auto animate-fade-in pb-12 space-y-8">
        <div className="flex items-center justify-between">
          <div>
             <h1 className="text-3xl font-bold font-display">Generation Complete</h1>
             <p className="text-muted-foreground">Your video is ready for distribution.</p>
          </div>
          <Button onClick={handleReset} variant="outline" className="rounded-full">
            Create Another
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Video Player */}
          <Card className="overflow-hidden bg-black aspect-[9/16] max-w-sm mx-auto shadow-2xl ring-1 ring-border lg:mx-0 w-full">
             {videoUrl ? (
               <video controls playsInline className="w-full h-full object-contain" src={videoUrl} />
             ) : (
               <div className="h-full flex items-center justify-center text-white">Video URL not available</div>
             )}
          </Card>

          {/* Details & Actions */}
          <div className="space-y-6">
             <Card className="border-2 border-success/20 shadow-xl bg-success/5">
                <CardHeader className="border-b border-success/10">
                   <div className="flex items-center justify-between">
                      <Badge variant="success" size="lg">Success</Badge>
                      <span className="text-xs font-mono text-muted-foreground">{result.jobId}</span>
                   </div>
                   <CardTitle className="mt-4 text-2xl font-bold leading-tight">{result.video.title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                   <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-background/50 rounded-xl border border-success/10">
                         <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Duration</p>
                         <p className="text-2xl font-black font-display">{formatDuration(result.video.duration)}</p>
                      </div>
                      <div className="p-4 bg-background/50 rounded-xl border border-success/10">
                         <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Cost</p>
                         <p className="text-2xl font-black font-display">{formatCurrency(result.cost.total)}</p>
                      </div>
                   </div>

                   {/* Actions */}
                   <div className="flex flex-col gap-3">
                      {videoUrl && (
                        <div className="flex gap-2">
                           <input 
                             readOnly 
                             value={videoUrl} 
                             className="flex-1 px-3 py-2 text-xs bg-background border border-border rounded-xl font-mono truncate" 
                           />
                           <Button size="sm" onClick={handleCopyLink} variant={copied ? 'default' : 'outline'}>
                              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                           </Button>
                        </div>
                      )}
                      
                      <Button onClick={() => window.open(videoUrl, '_blank')} size="lg" className="w-full h-12 rounded-xl text-base shadow-lg" leftIcon={<Download className="w-5 h-5" />}>
                        Download MP4
                      </Button>
                   </div>
                </CardContent>
             </Card>

             {/* Metrics */}
             {metrics && (
               <Card>
                 <CardHeader className="py-4 border-b border-border">
                   <CardTitle className="text-base flex items-center gap-2">
                     <Timer className="w-4 h-4 text-primary" />
                     Performance Metrics
                   </CardTitle>
                 </CardHeader>
                 <CardContent className="pt-4 grid grid-cols-2 gap-4">
                    <div className="flex justify-between text-sm">
                       <span className="text-muted-foreground">Script</span>
                       <span className="font-mono font-bold">{formatMs(metrics.scriptGenerationTime)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                       <span className="text-muted-foreground">Audio</span>
                       <span className="font-mono font-bold">{formatMs(metrics.audioGenerationTime)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                       <span className="text-muted-foreground">Media</span>
                       <span className="font-mono font-bold">{formatMs(metrics.mediaFetchTime)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                       <span className="text-muted-foreground">Render</span>
                       <span className="font-mono font-bold">{formatMs(metrics.renderTime)}</span>
                    </div>
                    <div className="col-span-2 pt-2 border-t border-border flex justify-between font-bold">
                       <span>Total Time</span>
                       <span>{formatMs(metrics.totalTime)}</span>
                    </div>
                 </CardContent>
               </Card>
             )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-12">
      {error && (
        <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-xl flex items-center gap-3 text-destructive animate-slide-up">
           <p className="text-sm font-bold">{error}</p>
        </div>
      )}
      
      <WizardGenerator onSuccess={handleSuccess} onError={handleError} />
    </div>
  );
}
