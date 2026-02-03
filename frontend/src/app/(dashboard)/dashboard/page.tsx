'use client';

import React, { useEffect, useState, memo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  PlayCircle,
  Video,
  TrendingUp,
  DollarSign,
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  Zap,
  LayoutDashboard,
  Star,
  Users,
  Key,
  BarChart3,
  Sparkles,
} from '@/components/ui/icons';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Badge,
  Spinner,
  EmptyState,
} from '@/components/ui';
import { useAuth } from '@/contexts/auth-context';
import { userApi, ApiError } from '@/lib/api-client';
import { formatNumber, formatCurrency, formatDuration, cn } from '@/lib/utils';
import type { ProfileResponse } from '@/types/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await userApi.getProfile() as ProfileResponse;
        setProfile(data);
      } catch (err) {
        if (err instanceof ApiError) setError(err.message);
        else setError('Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full scale-150 animate-pulse" />
          <Spinner size="lg" className="text-primary" />
        </div>
        <p className="text-muted-foreground font-bold animate-pulse uppercase tracking-widest text-xs">Syncing Workspace</p>
      </div>
    );
  }

  const stats = profile?.stats;

  return (
    <div className="space-y-10 animate-fade-in pb-12">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-foreground font-display">
            Welcome back, <span className="text-primary">{user?.name?.split(' ')[0] || 'Creator'}</span>!
          </h1>
        <div className="mt-2 text-muted-foreground font-medium flex items-center gap-2">
          <Badge variant="primary" size="sm" className="rounded-full">Pro Account</Badge>
          Workspace overview for today
        </div>
      </div>
      <Link href="/dashboard/generate">
        <Button size="lg" className="h-14 px-8 shadow-xl shadow-primary/20 group" leftIcon={<Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />}>
          Generate Video
        </Button>
      </Link>
    </div>

    {error && (
      <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-xl flex items-center gap-3 text-destructive animate-slide-up">
        <XCircle className="w-5 h-5" />
        <p className="text-sm font-bold">{error}</p>
      </div>
    )}

    {/* Stats Grid */}
    {!stats?.videos.total ? (
      <div className="py-12">
        <EmptyState
          icon={Video}
          title="Welcome to your Workspace"
          description="You haven't generated any videos yet. Start your journey by creating your first AI video."
          action={{
            label: 'Start Generation',
            onClick: () => router.push('/dashboard/generate')
          }}
        />
      </div>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Videos', value: formatNumber(stats?.videos.total || 0), icon: Video, color: 'bg-primary', text: 'text-primary' },
          { label: 'Success Rate', value: `${stats?.videos.total ? Math.round((stats.videos.completed / stats.videos.total) * 100) : 0}%`, icon: TrendingUp, color: 'bg-success', text: 'text-success' },
          { label: 'Total Duration', value: formatDuration(stats?.videos.total_duration || 0), icon: Clock, color: 'bg-warning', text: 'text-warning' },
          { label: 'Total Spent', value: formatCurrency(stats?.videos.total_cost || 0), icon: DollarSign, color: 'bg-info', text: 'text-info' },
        ].map((item, i) => (
          <Card key={i} className="group hover:border-primary/30 transition-all duration-normal overflow-hidden">
            <div className={cn("h-1.5 w-full", item.color)} />
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-1">{item.label}</p>
                  <p className="text-3xl font-black font-display text-foreground">{item.value}</p>
                </div>
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", item.color + "/10", item.text)}>
                  <item.icon className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )}

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Main Feed/Recent Activity */}
      <div className="lg:col-span-8 space-y-8">
         <Card className="border-2 border-border">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border bg-muted/30">
               <div>
                  <CardTitle className="text-xl">Quick Actions</CardTitle>
                  <p className="text-sm text-muted-foreground">Commonly used workspace tools</p>
               </div>
               <Badge variant="outline" className="font-bold">Active</Badge>
            </CardHeader>
              <CardContent className="pt-8">
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <ActionTile href="/dashboard/generate" icon={PlayCircle} title="New Video" description="Create a short" color="text-primary" />
                    <ActionTile href="/dashboard/keys" icon={Key} title="API Keys" description="Access tokens" color="text-warning" />
                    <ActionTile href="/dashboard/usage" icon={BarChart3} title="Usage Stats" description="Check quotas" color="text-success" />
                 </div>
              </CardContent>
           </Card>

           <Card className="border-2 border-border">
              <CardHeader className="border-b border-border bg-muted/30">
                 <CardTitle className="text-xl">Account Highlights</CardTitle>
              </CardHeader>
              <CardContent className="pt-8">
                 <div className="space-y-6">
                    <div className="flex items-start gap-4 p-4 bg-muted/50 rounded-2xl border border-border">
                       <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Star className="w-5 h-5 text-primary" />
                       </div>
                       <div>
                          <p className="font-bold text-foreground">Community Leader</p>
                          <p className="text-sm text-muted-foreground">You are in the top 5% of video creators this month. Keep it up!</p>
                       </div>
                    </div>
                    <div className="flex items-start gap-4 p-4 bg-muted/50 rounded-2xl border border-border">
                       <div className="w-10 h-10 bg-info/10 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Users className="w-5 h-5 text-info" />
                       </div>
                       <div>
                          <p className="font-bold text-foreground">Referral Bonus</p>
                          <p className="text-sm text-muted-foreground">Invite a friend and get $10 in generation credits instantly.</p>
                       </div>
                    </div>
                 </div>
              </CardContent>
           </Card>
        </div>

        {/* Sidebar Status */}
        <div className="lg:col-span-4 space-y-8">
           <Card className="border-2 border-border bg-muted/30">
              <CardHeader className="border-b border-border">
                 <CardTitle className="text-lg">Pipeline Status</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                 <StatusItem icon={CheckCircle2} label="Completed" value={stats?.videos.completed || 0} variant="success" />
                 <StatusItem icon={Clock} label="In Progress" value={stats?.videos.pending || 0} variant="warning" />
                 <StatusItem icon={XCircle} label="Failed" value={stats?.videos.failed || 0} variant="error" />
              </CardContent>
           </Card>

           <Card className="bg-primary border-none shadow-xl shadow-primary/20 text-primary-foreground relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-foreground/10 blur-3xl -mr-16 -mt-16" />
              <CardContent className="pt-8 relative z-10">
                 <Zap className="w-12 h-12 mb-6 opacity-50" />
                 <h3 className="text-2xl font-black font-display mb-2 leading-tight">Scale with the API</h3>
                 <p className="text-primary-foreground/80 text-sm mb-6 leading-relaxed">Automate your entire production workflow using our enterprise-grade REST API.</p>
                 <Link href="/dashboard/keys">
                    <Button variant="secondary" className="w-full h-12 rounded-xl font-bold bg-primary-foreground text-primary">Get API Keys</Button>
                 </Link>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}

function ActionTile({ href, icon: Icon, title, description, color }: { href: string, icon: any, title: string, description: string, color: string }) {
  return (
    <Link href={href} className="group p-6 bg-background border border-border rounded-2xl transition-all hover:border-primary/30 hover:shadow-lg active:scale-95">
       <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", color.replace('text', 'bg') + "/10", color)}>
          <Icon className="w-6 h-6" />
       </div>
       <p className="font-black font-display text-foreground text-lg mb-1">{title}</p>
       <p className="text-xs text-muted-foreground font-medium">{description}</p>
    </Link>
  );
}

function StatusItem({ icon: Icon, label, value, variant }: { icon: any, label: string, value: number, variant: any }) {
  return (
          <div className="flex items-center justify-between p-4 bg-background border border-border rounded-2xl group hover:border-primary/20 transition-colors">
       <div className="flex items-center gap-3">
          <Icon className={cn("w-5 h-5", variant === 'success' ? 'text-success' : variant === 'warning' ? 'text-warning' : 'text-destructive')} />
          <span className="text-sm font-bold text-foreground">{label}</span>
       </div>
       <Badge variant={variant} size="md" className="font-black">{value}</Badge>
    </div>
  );
}
