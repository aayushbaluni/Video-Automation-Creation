'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  User,
  Mail,
  Calendar,
  Shield,
  CheckCircle2,
  AlertCircle,
  Video,
  Clock,
  DollarSign,
  Save,
  ShieldCheck,
  Zap,
  Globe,
  Camera,
  KeyRound,
  Activity,
  TrendingUp,
  Settings,
} from '@/components/ui/icons';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Button,
  Input,
  Alert,
  Badge,
} from '@/components/ui';
import { useAuth } from '@/contexts/auth-context';
import { userApi, authApi, ApiError } from '@/lib/api-client';
import { formatDate, formatNumber, formatCurrency, formatDuration, cn } from '@/lib/utils';
import type { ProfileResponse } from '@/types/api';

export default function ProfilePage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = (await userApi.getProfile()) as ProfileResponse;
        setProfile(data);
        setName(data.user.name || '');
      } catch (err) {
        if (err instanceof ApiError) setError(err.message);
        else setError('Failed to load profile');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await userApi.updateProfile({ name });
      await refreshUser();
      setSuccess('Profile updated successfully');
      setTimeout(() => setSuccess(null), 5000);
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResendVerification = async () => {
    setIsResending(true);
    setError(null);
    setSuccess(null);
    try {
      await authApi.resendVerification();
      setSuccess('Verification email sent. Please check your inbox.');
      setTimeout(() => setSuccess(null), 5000);
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError('Failed to send verification email');
    } finally {
      setIsResending(false);
    }
  };

  if (isLoading) return <LoadingState message="Loading Profile" />;

  const stats = profile?.stats;
  const successRate = stats?.videos.total 
    ? Math.round((stats.videos.completed / stats.videos.total) * 100) 
    : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-foreground font-display">
            Profile & Identity
          </h1>
          <p className="mt-2 text-muted-foreground font-medium">
            Manage your account settings and view activity metrics
          </p>
        </div>
        {!user?.email_verified && (
          <Button 
            onClick={handleResendVerification} 
            variant="outline" 
            className="rounded-xl border-2 border-warning/50 text-warning hover:bg-warning/10 font-bold h-12 px-6" 
            isLoading={isResending}
            leftIcon={<Mail className="w-4 h-4" />}
          >
            Verify Email
          </Button>
        )}
      </div>

      {/* Alerts */}
      {error && (
        <Alert variant="error" className="animate-slide-up">
          <AlertCircle className="w-5 h-5" />
          <p className="text-sm font-bold">{error}</p>
        </Alert>
      )}

      {success && (
        <Alert variant="success" className="animate-slide-up">
          {success}
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-8">
          {/* Profile Card */}
          <Card className="border-2 border-border shadow-xl overflow-hidden">
            <div className="h-40 bg-gradient-to-br from-primary/20 via-primary/10 to-transparent relative">
              <div className="absolute bottom-0 left-8 transform translate-y-1/2">
                <div className="relative group">
                  <div className="w-28 h-28 bg-card rounded-3xl border-4 border-card shadow-2xl flex items-center justify-center backdrop-blur-sm">
                    <span className="text-5xl font-black text-primary font-display">
                      {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || '?'}
                    </span>
                  </div>
                  <button
                    className="absolute bottom-0 right-0 w-10 h-10 bg-primary rounded-2xl border-4 border-card flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform cursor-pointer group-hover:bg-primary/90"
                    onClick={() => {
                      // TODO: Implement avatar upload
                      setError('Avatar upload coming soon');
                    }}
                    title="Change avatar"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
            <CardContent className="pt-20 px-8 pb-8 space-y-8">
              {/* User Info Header */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-8 border-b border-border">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-3xl font-black font-display text-foreground leading-none">
                      {user?.name || 'User'}
                    </h2>
                    {user?.email_verified ? (
                      <Badge variant="success" size="sm" className="rounded-full">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Verified
                      </Badge>
                    ) : (
                      <Badge variant="warning" size="sm" className="rounded-full">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Unverified
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="w-4 h-4" />
                    <span className="text-sm font-medium">{user?.email}</span>
                  </div>
                </div>
                <Badge 
                  variant="outline" 
                  className="h-8 px-4 rounded-xl font-black tracking-widest text-[10px] bg-muted/50 uppercase"
                >
                  {user?.role || 'User'}
                </Badge>
              </div>

              {/* Profile Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <ProfileMeta 
                  icon={Shield} 
                  label="Account Level" 
                  value={user?.role || 'User'} 
                  capitalize 
                />
                <ProfileMeta 
                  icon={Calendar} 
                  label="Member Since" 
                  value={user?.created_at ? formatDate(user.created_at) : '-'} 
                />
                <ProfileMeta 
                  icon={Globe} 
                  label="Region" 
                  value="Global" 
                />
              </div>
            </CardContent>
          </Card>

          {/* Update Profile Form */}
          <Card className="border-2 border-border shadow-xl">
            <CardHeader className="border-b border-border bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-xl">Update Profile</CardTitle>
                  <CardDescription>Changes will be reflected across all platform services</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-8">
              <form onSubmit={handleUpdateProfile} className="space-y-6 max-w-2xl">
                <Input
                  label="Display Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your display name"
                  leftIcon={<User className="w-5 h-5" />}
                  className="h-12 bg-muted/30 border-2"
                  required
                />
                <Input
                  label="Email Address"
                  value={user?.email || ''}
                  disabled
                  leftIcon={<Mail className="w-5 h-5" />}
                  helperText="Email address cannot be changed. Contact support if you need to update it."
                  className="h-12 bg-muted/10 opacity-60 border-border"
                />
                <Button 
                  type="submit" 
                  isLoading={isSaving} 
                  size="lg" 
                  className="rounded-xl px-8 h-12 shadow-lg shadow-primary/20 font-bold"
                  leftIcon={<Save className="w-4 h-4" />}
                >
                  Save Changes
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Activity Summary */}
          {stats && (
            <Card className="border-2 border-border shadow-xl">
              <CardHeader className="border-b border-border bg-muted/30">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Activity Summary</CardTitle>
                    <CardDescription>Your platform usage and performance metrics</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <StatCard
                    icon={Video}
                    label="Total Videos"
                    value={formatNumber(stats.videos.total || 0)}
                    color="text-primary"
                    bgColor="bg-primary/10"
                  />
                  <StatCard
                    icon={TrendingUp}
                    label="Success Rate"
                    value={`${successRate}%`}
                    color="text-success"
                    bgColor="bg-success/10"
                  />
                  <StatCard
                    icon={Clock}
                    label="Total Duration"
                    value={formatDuration(stats.videos.total_duration || 0)}
                    color="text-warning"
                    bgColor="bg-warning/10"
                  />
                  <StatCard
                    icon={DollarSign}
                    label="Total Spend"
                    value={formatCurrency(stats.videos.total_cost || 0)}
                    color="text-accent"
                    bgColor="bg-accent/10"
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          {/* Security Status */}
          <Card className="border-2 border-border shadow-xl">
            <CardHeader className="bg-muted/30 border-b border-border">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <CardTitle className="text-lg">Security Status</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* Email Verification */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    Email Verification
                  </span>
                  {user?.email_verified ? (
                    <Badge variant="success" size="sm" className="rounded-full">
                      Verified
                    </Badge>
                  ) : (
                    <Badge variant="warning" size="sm" className="rounded-full">
                      Pending
                    </Badge>
                  )}
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div 
                    className={cn(
                      "h-full transition-all duration-500",
                      user?.email_verified ? "w-full bg-success" : "w-1/2 bg-warning"
                    )} 
                  />
                </div>
              </div>

              {/* Two-Factor Authentication */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    Two-Factor Auth
                  </span>
                  <Badge variant="outline" size="sm" className="rounded-full">
                    Disabled
                  </Badge>
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full w-0 bg-muted" />
                </div>
                <p className="text-xs text-muted-foreground">
                  Enable 2FA for enhanced account security
                </p>
              </div>

              {/* API Security */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    API Security
                  </span>
                  <Badge variant="success" size="sm" className="rounded-full">
                    Active
                  </Badge>
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full w-full bg-success" />
                </div>
              </div>

              <Button 
                variant="outline" 
                className="w-full rounded-xl border-2 font-bold h-12 mt-4"
                leftIcon={<Settings className="w-4 h-4" />}
                onClick={() => router.push('/dashboard/settings')}
              >
                Configure Security
              </Button>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="border-2 border-primary/10 shadow-xl shadow-primary/5">
            <CardHeader className="bg-primary/5 border-b border-primary/10">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                <CardTitle className="text-lg">Quick Stats</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              {stats && (
                <>
                  <SmallStat 
                    label="Completed" 
                    value={formatNumber(stats.videos.completed || 0)} 
                    icon={CheckCircle2} 
                    color="text-success" 
                  />
                  <SmallStat 
                    label="In Progress" 
                    value={formatNumber(stats.videos.pending || 0)} 
                    icon={Clock} 
                    color="text-warning" 
                  />
                  <SmallStat 
                    label="Failed" 
                    value={formatNumber(stats.videos.failed || 0)} 
                    icon={AlertCircle} 
                    color="text-destructive" 
                  />
                  <SmallStat 
                    label="API Requests" 
                    value={formatNumber(stats.usage?.total_requests || 0)} 
                    icon={Activity} 
                    color="text-primary" 
                  />
                </>
              )}
            </CardContent>
          </Card>

          {/* Account Actions */}
          <Card className="border-2 border-border">
            <CardHeader className="bg-muted/30 border-b border-border">
              <CardTitle className="text-lg flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-primary" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-3">
              <Button 
                variant="outline" 
                className="w-full rounded-xl border-2 font-bold h-12 justify-start"
                leftIcon={<KeyRound className="w-4 h-4" />}
                onClick={() => router.push('/dashboard/keys')}
              >
                Manage API Keys
              </Button>
              <Button 
                variant="outline" 
                className="w-full rounded-xl border-2 font-bold h-12 justify-start"
                leftIcon={<Activity className="w-4 h-4" />}
                onClick={() => router.push('/dashboard/usage')}
              >
                View Usage Stats
              </Button>
              <Button 
                variant="outline" 
                className="w-full rounded-xl border-2 font-bold h-12 justify-start"
                leftIcon={<Settings className="w-4 h-4" />}
                onClick={() => router.push('/dashboard/settings')}
              >
                Account Settings
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ProfileMeta({ 
  icon: Icon, 
  label, 
  value, 
  capitalize = false 
}: { 
  icon: any; 
  label: string; 
  value: string; 
  capitalize?: boolean;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
        <Icon className="w-3.5 h-3.5" />
        {label}
      </div>
      <p className={cn(
        "text-lg font-bold text-foreground font-display",
        capitalize && "capitalize"
      )}>
        {value}
      </p>
    </div>
  );
}

function SmallStat({ 
  label, 
  value, 
  icon: Icon, 
  color 
}: { 
  label: string; 
  value: string; 
  icon: any; 
  color: string;
}) {
  return (
    <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl border border-border hover:border-primary/20 transition-colors">
      <div className="flex items-center gap-3">
        <div className={cn(
          "w-8 h-8 rounded-xl bg-background border border-border flex items-center justify-center",
          color
        )}>
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-xs font-bold text-muted-foreground">{label}</span>
      </div>
      <span className="text-sm font-black font-display text-foreground">{value}</span>
    </div>
  );
}

function StatCard({ 
  icon: Icon, 
  label, 
  value, 
  color, 
  bgColor 
}: { 
  icon: any; 
  label: string; 
  value: string; 
  color: string; 
  bgColor: string;
}) {
  return (
    <div className="p-6 bg-muted/30 rounded-2xl border border-border hover:border-primary/20 transition-all group">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", bgColor, color)}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">
        {label}
      </p>
      <p className="text-2xl font-black font-display text-foreground leading-none">
        {value}
      </p>
    </div>
  );
}

function LoaderSpinner({ className }: { className?: string }) {
  return (
    <svg 
      className={cn("animate-spin", className)} 
      viewBox="0 0 24 24" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle 
        className="opacity-25" 
        cx="12" 
        cy="12" 
        r="10" 
        stroke="currentColor" 
        strokeWidth="4" 
      />
      <path 
        className="opacity-75" 
        fill="currentColor" 
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" 
      />
    </svg>
  );
}

function LoadingState({ message = 'Loading...', size = 'md' }: { message?: string; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-6">
      <div className="relative">
        <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full scale-150 animate-pulse" />
        <LoaderSpinner className={cn(
          "relative z-10 text-primary", 
          size === 'lg' ? 'w-12 h-12' : size === 'sm' ? 'w-6 h-6' : 'w-8 h-8'
        )} />
      </div>
      <p className="text-muted-foreground font-bold uppercase tracking-widest text-[10px] animate-pulse">
        {message}
      </p>
    </div>
  );
}
