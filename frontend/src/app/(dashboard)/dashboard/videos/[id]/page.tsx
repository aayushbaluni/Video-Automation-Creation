'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Play,
  Download,
  ExternalLink,
  Youtube,
  Cloud,
  Clock,
  DollarSign,
  Calendar,
  CheckCircle2,
  XCircle,
  Loader2,
  Copy,
  Check,
  Link2,
  FileVideo,
  AlertTriangle,
  Zap,
} from '@/components/ui/icons';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Badge,
} from '@/components/ui';
import { usageApi, pipelineApi, ApiError } from '@/lib/api-client';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import type { RecentJob } from '@/types/api';

function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || isNaN(seconds)) return '-';
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function safeCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) return '-';
  return formatCurrency(value);
}

export default function VideoDetailPage() {
  const params = useParams();
  const router = useRouter();
  const videoId = params.id as string;

  const [job, setJob] = useState<RecentJob | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [videoLoading, setVideoLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    async function fetchVideoDetails() {
      try {
        setIsLoading(true);
        setError(null);
        const response = await usageApi.getMyUsage('all');
        const usageData = response as { recentJobs?: { jobs: RecentJob[] } };
        const foundJob = usageData.recentJobs?.jobs.find((j) => j.id === videoId || j.jobId === videoId);
        if (foundJob) setJob(foundJob);
        else setError('Video not found');
      } catch (err) {
        if (err instanceof ApiError) setError(err.message);
        else setError('Failed to load video details');
      } finally {
        setIsLoading(false);
      }
    }
    if (videoId) fetchVideoDetails();
  }, [videoId]);

  const handleCopyLink = async () => {
    if (job?.videoUrl) {
      await navigator.clipboard.writeText(job.videoUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (job?.videoUrl) window.open(job.videoUrl, '_blank');
    else if (job?.jobId) window.open(pipelineApi.getDownloadUrl(job.jobId), '_blank');
  };

  const getVideoUrl = (): string | null => {
    return job?.videoUrl || (job?.jobId ? pipelineApi.getStreamUrl(job.jobId) : null);
  };

  const hasS3Url = Boolean(job?.videoUrl);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted-foreground font-medium animate-pulse">Retrieving video assets...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-2xl mx-auto space-y-8 py-12">
        <Button variant="ghost" onClick={() => router.back()} leftIcon={<ArrowLeft className="w-4 h-4" />}>Back to Dashboard</Button>
        <Card className="border-destructive/20 bg-destructive/5">
          <CardContent className="pt-12 pb-12 text-center space-y-4">
             <XCircle className="w-16 h-16 text-destructive mx-auto" />
             <h2 className="text-2xl font-black font-display text-foreground">Resource Not Found</h2>
             <p className="text-muted-foreground">{error || 'This video could not be located in your account.'}</p>
             <Button onClick={() => router.push('/dashboard/videos')} variant="outline">Browse My Videos</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()} className="rounded-xl h-12 w-12 border-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-black font-display tracking-tight text-foreground leading-none mb-2">
              {job.title || 'Untitled Video'}
            </h1>
            <div className="flex items-center gap-2">
               <Badge variant={job.status === 'completed' ? 'success' : job.status === 'failed' ? 'error' : 'warning'} className="rounded-full">
                  {job.status === 'completed' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                  {job.status}
               </Badge>
               <span className="text-xs text-muted-foreground font-medium">• Generated on {formatDate(job.createdAt)}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
           <Button onClick={handleDownload} size="lg" className="rounded-2xl h-14 px-8 shadow-xl shadow-primary/20" leftIcon={<Download className="w-5 h-5" />}>Download</Button>
           <Button onClick={handleCopyLink} variant="outline" size="lg" className="rounded-2xl h-14 px-8 border-2" leftIcon={copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}>{copied ? 'Copied' : 'Copy Link'}</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Player Area */}
        <div className="lg:col-span-8 space-y-8">
           <Card className="overflow-hidden border-2 border-border shadow-2xl bg-black/5">
              <CardContent className="p-0">
                 {job.status === 'completed' && getVideoUrl() ? (
                    <div className="relative aspect-[9/16] max-w-sm mx-auto bg-black overflow-hidden group">
                       {!videoError ? (
                          <>
                             {videoLoading && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-md z-10">
                                   <Loader2 className="w-12 h-12 text-white animate-spin" />
                                </div>
                             )}
                             <video ref={videoRef} controls playsInline preload="auto" className="w-full h-full object-contain" onLoadedData={() => setVideoLoading(false)} src={getVideoUrl() || ''} />
                          </>
                       ) : (
                          <div className="h-full flex flex-col items-center justify-center p-12 text-center text-white space-y-6">
                             <AlertTriangle className="w-16 h-16 text-warning" />
                             <p className="text-xl font-black font-display">Player Error</p>
                             <p className="text-sm text-zinc-400">The video preview is blocked by browser policies. Please use the direct link or download option.</p>
                             <Button onClick={() => window.open(getVideoUrl() || '', '_blank')} variant="secondary" className="w-full rounded-2xl" leftIcon={<ExternalLink className="w-4 h-4" />}>Open Direct URL</Button>
                          </div>
                       )}
                    </div>
                 ) : (
                    <div className="aspect-[9/16] max-w-sm mx-auto flex flex-col items-center justify-center p-12 text-center space-y-6 bg-muted/30">
                       <FileVideo className="w-20 h-20 text-muted-foreground/30" />
                       <p className="text-lg font-bold text-muted-foreground font-display">Video Unavailable</p>
                    </div>
                 )}
              </CardContent>
           </Card>

           <Card className="border-2 border-primary/10">
              <CardHeader className="border-b border-primary/10 bg-primary/5">
                 <CardTitle className="text-xl">Content Analysis</CardTitle>
              </CardHeader>
              <CardContent className="pt-8 space-y-6">
                 <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-3">Topic & Prompt</h4>
                    <p className="text-lg font-medium text-foreground leading-relaxed italic">&quot;{job.topic}&quot;</p>
                 </div>
                 {job.youtubeUrl && (
                    <div className="p-6 bg-destructive/5 border-2 border-destructive/10 rounded-[2rem] group hover:border-destructive transition-all">
                       <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                             <Youtube className="w-8 h-8 text-destructive" />
                             <span className="text-xl font-black font-display text-foreground">Live on YouTube</span>
                          </div>
                          <Badge variant="success" className="px-4 py-1">Published</Badge>
                       </div>
                       <a href={job.youtubeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 bg-white border border-border rounded-2xl text-destructive font-black hover:shadow-lg transition-all">
                          {job.youtubeUrl}
                          <ExternalLink className="w-5 h-5" />
                       </a>
                    </div>
                 )}
              </CardContent>
           </Card>
        </div>

        {/* Sidebar Info */}
        <div className="lg:col-span-4 space-y-6">
           <Card className="border-2 border-border">
              <CardHeader className="border-b border-border bg-muted/30">
                 <CardTitle className="text-lg">Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                 <div className="grid grid-cols-1 gap-4">
                    <div className="flex items-center justify-between p-4 bg-background border border-border rounded-2xl">
                       <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                             <Clock className="w-5 h-5 text-primary" />
                          </div>
                          <span className="text-sm font-bold text-muted-foreground">Duration</span>
                       </div>
                       <span className="text-xl font-black font-display">{formatDuration(job.duration)}</span>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-background border border-border rounded-2xl">
                       <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-success/10 rounded-xl flex items-center justify-center">
                             <DollarSign className="w-5 h-5 text-success" />
                          </div>
                          <span className="text-sm font-bold text-muted-foreground">Gen Cost</span>
                       </div>
                       <span className="text-xl font-black font-display text-success">{safeCurrency(job.cost)}</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-background border border-border rounded-2xl">
                       <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-warning/10 rounded-xl flex items-center justify-center">
                             <Zap className="w-5 h-5 text-warning" />
                          </div>
                          <span className="text-sm font-bold text-muted-foreground">Cloud Sync</span>
                       </div>
                       {hasS3Url ? (
                          <Badge variant="primary" className="bg-info text-white font-bold px-3 py-1">ACTIVE</Badge>
                       ) : (
                          <Badge variant="outline" className="text-muted-foreground font-bold px-3 py-1">LOCAL</Badge>
                       )}
                    </div>
                 </div>

                 <div className="pt-6 border-t border-border space-y-4">
                    <div>
                       <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Created At</p>
                       <p className="text-sm font-bold text-foreground">{formatDate(job.createdAt)}</p>
                    </div>
                    {job.completedAt && (
                       <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Completed At</p>
                          <p className="text-sm font-bold text-foreground">{formatDate(job.completedAt)}</p>
                       </div>
                    )}
                 </div>
              </CardContent>
           </Card>

           <Card className="bg-muted/50 border-2 border-border">
              <CardHeader>
                 <CardTitle className="text-lg">Resource Fingerprint</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Job ID</p>
                    <div className="p-3 bg-white border border-border rounded-xl font-mono text-[10px] text-muted-foreground break-all shadow-inner">
                       {job.jobId}
                    </div>
                 </div>
                 {job.s3Key && (
                    <div className="space-y-2">
                       <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Storage Key</p>
                       <div className="p-3 bg-white border border-border rounded-xl font-mono text-[10px] text-muted-foreground break-all shadow-inner">
                          {job.s3Key}
                       </div>
                    </div>
                 )}
                 <div className="flex items-center gap-2 text-xs font-bold text-primary p-4 bg-primary/5 rounded-2xl border border-primary/10">
                    <Cloud className="w-4 h-4" />
                    <span>Resource is immutable and encrypted</span>
                 </div>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
