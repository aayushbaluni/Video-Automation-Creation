'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  TrendingUp,
  Clock,
  DollarSign,
  Activity,
  Calendar,
  Video,
  CheckCircle2,
  XCircle,
  Loader2,
  Play,
  ExternalLink,
  FileVideo,
  Cloud,
  Eye,
  ArrowRight,
  BarChart3,
  Layers,
  Zap,
  ArrowLeft,
} from '@/components/ui/icons';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Alert,
  Select,
  Badge,
  Button,
  EmptyState,
} from '@/components/ui';
import { usageApi, ApiError } from '@/lib/api-client';
import { formatNumber, formatCurrency, formatDate, cn } from '@/lib/utils';
import type { UsageStats } from '@/types/api';

const periodOptions = [
  { value: 'day', label: 'Last 24 hours' },
  { value: 'week', label: 'Last 7 days' },
  { value: 'month', label: 'Last 30 days' },
  { value: 'all', label: 'All time' },
];

function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || isNaN(seconds)) return '-';
  const roundedSeconds = Math.round(seconds * 100) / 100;
  if (roundedSeconds < 60) return `${roundedSeconds.toFixed(2)}s`;
  const mins = Math.floor(roundedSeconds / 60);
  const secs = (roundedSeconds % 60).toFixed(2);
  return `${mins}m ${secs}s`;
}

function formatResponseTime(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || isNaN(ms)) return '-';
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export default function UsagePage() {
  const router = useRouter();
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [period, setPeriod] = useState('month');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsage = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = (await usageApi.getMyUsage(period)) as UsageStats;
        setStats(data);
      } catch (err) {
        if (err instanceof ApiError) setError(err.message);
        else setError('Failed to load usage statistics');
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsage();
  }, [period]);

  if (isLoading) return <LoadingState message="Calculating Platform Metrics" />;

  const usage = stats?.usage;
  const videos = stats?.videos;
  const successRate = videos?.total ? Math.round((videos.completed / videos.total) * 100) : 0;
  const endpointEntries = usage?.requests_by_endpoint ? Object.entries(usage.requests_by_endpoint) : [];

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => router.back()} 
            className="rounded-xl h-12 w-12 border-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-4xl font-black tracking-tight text-foreground font-display">Resource Audit</h1>
            <p className="mt-2 text-muted-foreground font-medium flex items-center gap-2">
               Detailed breakdown of pipeline activity and costs
               <Badge variant="outline" className="font-bold">LIVE</Badge>
            </p>
          </div>
        </div>
        <div className="w-64">
          <Select
            label="Time Window"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            options={periodOptions}
            className="h-12 bg-background border-2 border-border"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-xl flex items-center gap-3 text-destructive animate-slide-up">
          <XCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-bold">{error}</p>
        </div>
      )}

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Requests', value: formatNumber(usage?.total_requests || 0), icon: Activity, color: 'bg-primary', text: 'text-primary' },
          { label: 'Network Health', value: `${successRate}%`, icon: TrendingUp, color: 'bg-success', text: 'text-success' },
          { label: 'Avg Latency', value: formatResponseTime(usage?.avg_response_time || 0), icon: Clock, color: 'bg-warning', text: 'text-warning' },
          { label: 'Cumulative Cost', value: formatCurrency(usage?.total_cost || 0), icon: DollarSign, color: 'bg-accent', text: 'text-accent' },
        ].map((item, i) => (
          <Card key={i} className="group hover:border-primary/30 transition-all duration-normal">
            <CardContent className="pt-8">
              <div className="flex items-center justify-between mb-4">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform", item.color + "/10", item.text)}>
                  <item.icon className="w-6 h-6" />
                </div>
                <Badge variant="outline" size="sm" className="font-bold border-border/50">DATA POINT</Badge>
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">{item.label}</p>
              <p className="text-3xl font-black font-display text-foreground leading-none">{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Endpoint Analysis */}
        <div className="lg:col-span-7 space-y-8">
           <Card className="border-2 border-border shadow-xl">
              <CardHeader className="border-b border-border bg-muted/30">
                 <div className="flex items-center justify-between">
                    <CardTitle className="text-xl">Endpoint Utilization</CardTitle>
                    <BarChart3 className="w-5 h-5 text-muted-foreground" />
                 </div>
              </CardHeader>
              <CardContent className="pt-8">
                 {endpointEntries.length > 0 ? (
                    <div className="space-y-8">
                       {endpointEntries.map(([endpoint, count]) => {
                          const percentage = usage?.total_requests ? (count / usage.total_requests) * 100 : 0;
                          return (
                             <div key={endpoint} className="space-y-3 group">
                                <div className="flex items-center justify-between">
                                   <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10 font-mono text-[10px] font-bold text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                         POST
                                      </div>
                                      <span className="font-bold text-foreground font-mono text-sm">{endpoint}</span>
                                   </div>
                                   <div className="flex items-center gap-3">
                                      <Badge variant="secondary" className="font-bold px-3">{formatNumber(count)} calls</Badge>
                                      <span className="text-xs font-black font-display text-primary">{percentage.toFixed(1)}%</span>
                                   </div>
                                </div>
                                <div className="relative h-3 w-full bg-muted rounded-full overflow-hidden shadow-inner">
                                   <div 
                                      className="absolute inset-y-0 left-0 bg-primary group-hover:bg-primary/80 transition-all duration-1000 ease-out"
                                      style={{ width: `${Math.max(percentage, 2)}%` }} 
                                   />
                                </div>
                             </div>
                          )
                       })}
                    </div>
                 ) : (
                    <div className="py-20 text-center">
                       <Zap className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                       <p className="text-muted-foreground font-medium">No traffic detected in this period.</p>
                    </div>
                 )}
              </CardContent>
           </Card>

           {/* Daily Breakdown Table */}
           <Card className="border-2 border-border shadow-lg">
              <CardHeader className="border-b border-border bg-muted/30">
                 <CardTitle className="text-xl">Chronological Feed</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                       <thead>
                          <tr className="bg-muted/50 border-b border-border">
                             <th className="text-left py-4 px-6 font-black uppercase tracking-widest text-[10px] text-muted-foreground">Log Entry</th>
                             <th className="text-right py-4 px-6 font-black uppercase tracking-widest text-[10px] text-muted-foreground">Event Count</th>
                             <th className="text-right py-4 px-6 font-black uppercase tracking-widest text-[10px] text-muted-foreground">Status</th>
                          </tr>
                       </thead>
                       <tbody>
                          {usage?.requests_by_day?.map((day, idx) => (
                             <tr key={idx} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                                <td className="py-4 px-6 font-bold text-foreground font-display">{formatDate(day.date)}</td>
                                <td className="py-4 px-6 text-right font-mono font-medium">{formatNumber(day.count)}</td>
                                <td className="py-4 px-6 text-right">
                                   <Badge variant="success" size="sm" className="rounded-xl px-2">SYNCED</Badge>
                                </td>
                             </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>
              </CardContent>
           </Card>
        </div>

        {/* Video Activity Feed */}
        <div className="lg:col-span-5 space-y-8">
           <Card className="border-2 border-primary/10 shadow-xl overflow-hidden">
              <div className="h-2 bg-primary/20" />
              <CardHeader className="pt-8 px-8">
                 <CardTitle className="text-2xl font-black font-display flex items-center gap-3">
                    <Layers className="w-6 h-6 text-primary" />
                    Production Log
                 </CardTitle>
                 <p className="text-sm text-muted-foreground">Real-time video pipeline history</p>
              </CardHeader>
              <CardContent className="px-0 pt-4">
                 <div className="divide-y divide-border">
                    {!stats?.recentJobs?.jobs?.length ? (
                       <div className="px-8 py-12">
                          <EmptyState
                             icon={Video}
                             title="No Videos Yet"
                             description="You haven't generated any videos in this period. Start your first production now."
                             action={{
                                label: 'Create Video',
                                onClick: () => router.push('/dashboard/generate')
                             }}
                             className="border-none bg-transparent p-0"
                          />
                       </div>
                    ) : (
                       stats.recentJobs.jobs.map((job) => (
                          <div key={job.id} onClick={() => router.push(`/dashboard/videos/${job.id}`)} className="p-6 hover:bg-primary/5 cursor-pointer transition-all group relative">
                             <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary scale-y-0 group-hover:scale-y-100 transition-transform origin-top" />
                             <div className="flex items-start justify-between gap-4">
                                <div className="space-y-2 min-w-0">
                                   <div className="flex flex-wrap items-center gap-2">
                                      <h4 className="font-bold text-foreground font-display truncate group-hover:text-primary transition-colors">{job.title}</h4>
                                      <Badge variant={job.status === 'completed' ? 'success' : 'warning'} size="sm" className="rounded-full text-[9px] uppercase tracking-tighter">
                                         {job.status}
                                      </Badge>
                                   </div>
                                   <p className="text-xs text-muted-foreground font-medium italic truncate">&quot;{job.topic}&quot;</p>
                                   <div className="flex items-center gap-4 pt-2">
                                      <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                                         <Clock className="w-3 h-3" />
                                         {formatDuration(job.duration)}
                                      </div>
                                      <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                                         <DollarSign className="w-3 h-3" />
                                         {formatCurrency(job.cost ?? 0)}
                                      </div>
                                      <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                                         <Calendar className="w-3 h-3" />
                                         {formatDate(job.createdAt)}
                                      </div>
                                   </div>
                                </div>
                                <div className="w-10 h-10 rounded-xl bg-muted group-hover:bg-primary/10 flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0">
                                   <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </div>
                             </div>
                          </div>
                       ))
                    )}
                 </div>
                 <div className="p-6 bg-muted/30 border-t border-border">
                    <Button variant="outline" className="w-full rounded-xl font-bold h-12 border-2" onClick={() => router.push('/dashboard/generate')}>Generate New Video</Button>
                 </div>
              </CardContent>
           </Card>

           <Card className="bg-muted/50 border-2 border-border border-dashed">
              <CardContent className="py-10 text-center">
                 <div className="w-16 h-16 bg-background rounded-2xl flex items-center justify-center mx-auto mb-4 border border-border shadow-sm">
                    <FileVideo className="w-6 h-6 text-muted-foreground/40" />
                 </div>
                 <p className="text-sm font-bold text-foreground font-display">Deep Audit Mode</p>
                 <p className="text-xs text-muted-foreground max-w-[200px] mx-auto mt-1 leading-relaxed">System syncing with production database. Data updates every 60 seconds.</p>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}

function LoaderSpinner({ className }: { className?: string }) {
  return (
    <svg className={cn("animate-spin", className)} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );
}

function LoadingState({ message = 'Loading...', size = 'md' }: { message?: string; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-6">
      <div className="relative">
        <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full scale-150 animate-pulse" />
        <LoaderSpinner className={cn("relative z-10 text-primary", size === 'lg' ? 'w-12 h-12' : 'w-8 h-8')} />
      </div>
      <p className="text-muted-foreground font-bold uppercase tracking-widest text-[10px] animate-pulse">{message}</p>
    </div>
  );
}
