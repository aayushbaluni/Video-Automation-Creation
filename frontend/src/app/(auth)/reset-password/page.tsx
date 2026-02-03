'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Eye, EyeOff, CheckCircle2, Shield, Video, ArrowRight } from '@/components/ui/icons';
import { Button, Input, Card, CardContent, LoadingState } from '@/components/ui';
import { authApi, ApiError } from '@/lib/api-client';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError('Invalid or missing reset token');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setIsLoading(true);
    try {
      await authApi.resetPassword(token, password);
      setIsSuccess(true);
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="animate-fade-in max-w-md w-full mx-auto">
        <Card className="border-2 border-destructive/20 bg-destructive/5 rounded-[2rem] overflow-hidden">
          <CardContent className="py-12 px-8 text-center space-y-6">
            <h2 className="text-xl font-black font-display text-destructive">Invalid Protocol</h2>
            <p className="text-sm text-muted-foreground font-medium">The reset token is missing or has expired.</p>
            <Link href="/forgot-password">
              <Button className="w-full h-12 rounded-xl">Request New Token</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="animate-fade-in max-w-md w-full mx-auto">
        <Card className="border-2 border-success/20 shadow-2xl rounded-[2rem] overflow-hidden">
          <div className="h-2 bg-success w-full" />
          <CardContent className="pt-12 pb-12 px-8 text-center space-y-6">
            <div className="w-20 h-20 mx-auto bg-success rounded-3xl flex items-center justify-center shadow-lg shadow-success/20">
              <CheckCircle2 className="w-10 h-10 text-white" />
            </div>
            <div className="space-y-2">
               <h2 className="text-2xl font-black text-foreground font-display tracking-tight">Vault Updated</h2>
               <p className="text-muted-foreground text-sm font-medium leading-relaxed px-4">Your secret credentials have been successfully rotated.</p>
            </div>
            <Button onClick={() => router.push('/login')} className="w-full h-14 rounded-2xl text-lg font-black shadow-xl shadow-primary/20">Sign In Now</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="animate-fade-in max-w-md w-full mx-auto">
      <div className="text-center mb-10">
        <Link href="/" className="inline-flex items-center gap-2 mb-6 group transition-transform hover:scale-105">
           <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
              <Video className="w-7 h-7 text-primary-foreground" />
           </div>
           <span className="text-2xl font-black tracking-tight text-foreground font-display">VideoAI</span>
        </Link>
        <h1 className="text-3xl font-black text-foreground font-display">New Credentials</h1>
        <p className="mt-2 text-muted-foreground font-medium">Establish your new vault secret.</p>
      </div>

      <Card className="border-2 border-border shadow-2xl shadow-primary/5 rounded-[2rem] overflow-hidden">
        <div className="h-2 bg-primary w-full" />
        <CardContent className="pt-10 pb-10 px-8">
          {error && (
            <div className="mb-8 p-4 bg-destructive/10 border border-destructive/20 rounded-2xl flex items-center gap-3 text-destructive animate-slide-up">
              <p className="text-sm font-bold">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="New Secret"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              leftIcon={<Lock className="w-5 h-5" />}
              rightIcon={
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-muted-foreground hover:text-foreground transition-colors" tabIndex={-1}>
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              }
              helperText="Minimum 8 characters"
              required
              autoComplete="new-password"
              autoFocus
              className="h-12 bg-muted/30 border-2"
            />

            <Input
              label="Confirm Secret"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              leftIcon={<Lock className="w-5 h-5" />}
              required
              autoComplete="new-password"
              className="h-12 bg-muted/30 border-2"
            />

            <Button
              type="submit"
              className="w-full h-14 rounded-2xl text-lg font-black shadow-xl shadow-primary/20 group"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-5 h-5" />}
            >
              Sync Credentials
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<LoadingState message="Connecting to Identity Provider" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
