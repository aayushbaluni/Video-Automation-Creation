'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { 
  Sparkles, ArrowRight, Settings2, Youtube, Play, CheckCircle2, 
  Layers, Cloud, Zap, ChevronLeft, Info
} from '@/components/ui/icons';
import { 
  Card, CardContent, Button, Textarea, Select, Badge, Progress 
} from '@/components/ui';
import { cn, formatCurrency } from '@/lib/utils';
import { pipelineApi, ApiError } from '@/lib/api-client';
import type { GenerateVideoResponse, JobStatus, PipelineResult } from '@/types/api';
import { toast } from 'sonner';

// Constants
const voiceOptions = [
  { value: 'en-US-Neural2-J', label: 'US English - Male (Professional) ⭐ Recommended' },
  { value: 'en-US-Neural2-F', label: 'US English - Female (Professional)' },
  { value: 'en-GB-Neural2-B', label: 'British English - Male' },
  { value: 'en-GB-Neural2-A', label: 'British English - Female' },
  { value: 'en-AU-Neural2-B', label: 'Australian English - Male' },
];

const captionStyleOptions = [
  { value: 'karaoke', label: 'Karaoke (High Retention) ⭐ Recommended' },
  { value: 'bounce', label: 'Bounce (Dynamic)' },
  { value: 'emoji', label: 'Emoji (Engaging)' },
  { value: 'simple', label: 'Minimalist' },
];

interface WizardGeneratorProps {
  onSuccess: (result: PipelineResult, jobId: string) => void;
  onError: (error: string) => void;
}

export function WizardGenerator({ onSuccess, onError }: WizardGeneratorProps) {
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  
  // Form State
  const [topic, setTopic] = useState('');
  const [voice, setVoice] = useState('en-US-Neural2-J');
  const [uploadToYouTube, setUploadToYouTube] = useState(false);
  const [preferAiImages, setPreferAiImages] = useState(false);
  const [captionStyle, setCaptionStyle] = useState('karaoke');
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Generation State
  const pollingRef = useRef<boolean>(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastProgressRef = useRef<number>(0);
  const lastMessageRef = useRef<string>('');

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      pollingRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const pollStatus = useCallback(async (jobId: string) => {
    pollingRef.current = true;
    
    const poll = async () => {
      if (!pollingRef.current) return;
      
      try {
        const status = (await pipelineApi.getStatus(jobId)) as JobStatus;
        const newProgress = status.progress?.percent ?? 0;
        const newMessage = status.progress?.message ?? 'Processing...';

        // Only update state if values actually changed to prevent unnecessary re-renders
        if (newProgress !== lastProgressRef.current) {
          setProgress(newProgress);
          lastProgressRef.current = newProgress;
        }
        if (newMessage !== lastMessageRef.current) {
          setStatusMessage(newMessage);
          lastMessageRef.current = newMessage;
        }

        if (status.status === 'completed') {
          const result = await pipelineApi.getResult(jobId) as PipelineResult;
          setIsGenerating(false);
          pollingRef.current = false;
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }
          toast.success('Video generated successfully!', {
            description: 'Your masterpiece is ready to view.',
            action: {
              label: 'View Video',
              onClick: () => (window.location.href = `/dashboard/videos/${jobId}`)
            }
          });
          onSuccess(result, jobId);
          return;
        }
        if (status.status === 'failed') {
          setIsGenerating(false);
          pollingRef.current = false;
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }
          const errorMsg = status.error?.message || 'Generation failed';
          toast.error('Generation failed', { description: errorMsg });
          onError(errorMsg);
          return;
        }
        
        // Schedule next poll
        if (pollingRef.current) {
          timeoutRef.current = setTimeout(poll, status.polling?.recommended || 3000);
        }
      } catch (err) {
        setIsGenerating(false);
        pollingRef.current = false;
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        onError('Lost connection to server');
      }
    };

    // Start polling
    poll();
  }, [onSuccess, onError]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setProgress(0);
    setStatusMessage('Initializing pipeline...');
    
    try {
      const response = await pipelineApi.generate({
        topic,
        voice,
        enableCaptions: true,
        captionStyle: captionStyle as any,
        preferAiImages,
        uploadToYouTube,
      }) as GenerateVideoResponse;

      toast.info('Generation started', {
        description: 'We are researching and scripting your video now.'
      });
      pollStatus(response.jobId);
    } catch (err) {
      setIsGenerating(false);
      if (err instanceof ApiError) onError(err.message);
      else onError('Failed to start generation');
    }
  };

  // Step 1: Topic
  if (step === 1) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="text-center space-y-2 mb-8">
          <h2 className="text-3xl font-bold font-display">What do you want to create?</h2>
          <p className="text-muted-foreground">Describe your video idea in detail.</p>
        </div>

        <Card className="border-2 border-primary/20 shadow-lg shadow-primary/5">
          <CardContent className="p-6">
            <Textarea 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. 5 amazing facts about Quantum Computers"
              className="min-h-[200px] text-lg p-6 bg-muted/20 border-border/50 focus:bg-background transition-[background-color] resize-none"
              autoFocus
            />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button 
            size="lg" 
            onClick={() => setStep(2)} 
            disabled={!topic.trim()}
            className="rounded-xl h-14 px-8 text-lg font-bold shadow-xl shadow-primary/20"
            rightIcon={<ArrowRight className="w-5 h-5" />}
          >
            Next: Configure
          </Button>
        </div>
      </div>
    );
  }

  // Step 2: Configuration
  if (step === 2) {
    return (
      <div className="space-y-6 animate-slide-up">
        <div className="flex items-center justify-between mb-8">
          <Button variant="ghost" onClick={() => setStep(1)} leftIcon={<ChevronLeft className="w-4 h-4" />}>Back</Button>
          <h2 className="text-2xl font-bold font-display">Customize Style</h2>
          <div className="w-20" /> {/* Spacer */}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-border bg-muted/10 cursor-pointer hover:border-primary/50 transition-[border-color]">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-info/10 flex items-center justify-center text-info">
                  <Settings2 className="w-4 h-4" />
                </div>
                <h3 className="font-bold">Voice & Style</h3>
              </div>
              <Select 
                label="Narrator Voice" 
                value={voice} 
                onChange={(e) => setVoice(e.target.value)} 
                options={voiceOptions} 
              />
              <Select 
                label="Caption Style" 
                value={captionStyle} 
                onChange={(e) => setCaptionStyle(e.target.value)} 
                options={captionStyleOptions} 
              />
            </CardContent>
          </Card>

          <Card className="border-border bg-muted/10 transition-all md:col-span-2">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    <Layers className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold">Visuals & Distribution</h3>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary"
                >
                  {showAdvanced ? 'Hide Advanced' : 'Show Advanced'}
                </Button>
              </div>

              {showAdvanced && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-background border border-border transition-all hover:border-primary/20">
                    <div className="flex items-center gap-3">
                      <Cloud className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-bold">Use AI Images</p>
                        <p className="text-[10px] text-muted-foreground">Generate custom visuals</p>
                      </div>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={preferAiImages} 
                      onChange={(e) => setPreferAiImages(e.target.checked)}
                      className="w-5 h-5 rounded border-muted-foreground/30 text-primary focus:ring-primary"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-background border border-border transition-all hover:border-primary/20">
                    <div className="flex items-center gap-3">
                      <Youtube className="w-5 h-5 text-destructive" />
                      <div>
                        <p className="text-sm font-bold">Upload to YouTube</p>
                        <p className="text-[10px] text-muted-foreground">Auto-publish as Shorts</p>
                      </div>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={uploadToYouTube} 
                      onChange={(e) => setUploadToYouTube(e.target.checked)}
                      className="w-5 h-5 rounded border-muted-foreground/30 text-primary focus:ring-primary"
                    />
                  </div>
                </div>
              )}
              
              {!showAdvanced && (
                <div className="text-center py-4 text-xs text-muted-foreground italic">
                  Advanced options hidden. Standard defaults applied.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end pt-4">
          <Button 
            size="lg" 
            onClick={() => setStep(3)} 
            className="rounded-xl h-14 px-8 text-lg font-bold shadow-xl shadow-primary/20"
            rightIcon={<ArrowRight className="w-5 h-5" />}
          >
            Next: Review
          </Button>
        </div>
      </div>
    );
  }

  // Step 3: Review & Generate
  if (step === 3) {
    if (isGenerating) {
      return (
        <div className="max-w-xl mx-auto text-center space-y-10 animate-fade-in py-12">
          <div className="relative inline-block">
             {/* Removed animate-pulse to prevent blinking - using static glow instead */}
             <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-150" />
             <div className="relative w-24 h-24 bg-primary rounded-3xl flex items-center justify-center mx-auto shadow-2xl">
                <Sparkles className="w-12 h-12 text-primary-foreground animate-spin" />
             </div>
          </div>
          
          <div className="space-y-4">
             <div className="flex items-center justify-between mb-2">
                {/* Removed animate-pulse - badge is already visible enough */}
                <Badge variant="primary" size="lg" className="rounded-full">Processing...</Badge>
                <span className="text-2xl font-black text-primary font-display">{progress}%</span>
             </div>
             <Progress value={progress} size="lg" className="h-4" />
             <p className="text-lg font-medium text-foreground italic">&quot;{statusMessage}&quot;</p>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-2xl mx-auto space-y-8 animate-slide-up">
        <div className="text-center mb-8">
           <h2 className="text-3xl font-bold font-display">Ready to Launch?</h2>
           <p className="text-muted-foreground">Review your configuration before generating.</p>
        </div>

        <Card className="border-2 border-primary/20 bg-muted/5">
          <CardContent className="p-8 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Topic</span>
              <p className="text-lg font-medium text-foreground p-4 bg-background rounded-xl border border-border">
                {topic}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="p-4 bg-background rounded-xl border border-border">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Voice</span>
                  <p className="font-medium mt-1 truncate">{voiceOptions.find(v => v.value === voice)?.label}</p>
               </div>
               <div className="p-4 bg-background rounded-xl border border-border">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Captions</span>
                  <p className="font-medium mt-1 capitalize">{captionStyle}</p>
               </div>
            </div>

            <div className="flex items-center gap-2 p-4 bg-primary/5 border border-primary/10 rounded-xl text-primary text-sm">
               <Zap className="w-4 h-4" />
               <span className="font-bold">Estimated Cost:</span>
               <span>~$0.05 - $0.15</span>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button variant="outline" size="lg" onClick={() => setStep(2)} className="flex-1 h-14 rounded-xl font-bold">
            Back
          </Button>
          <Button 
            size="lg" 
            onClick={handleGenerate} 
            className="flex-[2] h-14 rounded-xl text-lg font-black shadow-xl shadow-primary/20 group"
            leftIcon={<Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />}
          >
            Generate Video
          </Button>
        </div>
      </div>
    );
  }

  return null;
}
