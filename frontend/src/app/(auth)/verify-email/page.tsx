'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, X, Video, Shield, ArrowRight } from '@/components/ui/icons';
import { Button, Card, CardContent, LoadingState } from '@/components/ui';
import { authApi, ApiError } from '@/lib/api-client';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setStatus('error');
        setError('Invalid or missing verification token');
        return;
      }
      try {
        await authApi.verifyEmail(token);
        setStatus('success');
      } catch (err) {
        setStatus('error');
        if (err instanceof ApiError) setError(err.message);
        else setError('Failed to verify email');
      }
    };
    verifyEmail();
  }, [token]);

  if (status === 'loading') {
    return (
      <Card className="border-2 border-border shadow-2xl rounded-[2rem] overflow-hidden">
        <CardContent className="py-20 text-center space-y-8">
          <div className="relative inline-block">
             <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-150 animate-pulse" />
             <div className="relative w-20 h-20 bg-primary rounded-3xl flex items-center justify-center mx-auto shadow-2xl">
                <Video className="w-10 h-10 text-white animate-pulse" />
             </div>
          </div>
          <div className="space-y-2">
             <h2 className="text-xl font-black font-display text-foreground uppercase tracking-widest">Validating Identity</h2>
             <p className="text-sm text-muted-foreground font-medium">Synchronizing authentication token with global vault...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (status === 'success') {
    return (
      <Card className="border-2 border-success/20 shadow-2xl rounded-[2rem] overflow-hidden">
        <div className="h-2 bg-success w-full" />
        <CardContent className="pt-12 pb-12 px-8 text-center space-y-8">
          <div className="w-24 h-24 mx-auto bg-success rounded-[2rem] flex items-center justify-center shadow-xl shadow-success/20">
            <Shield className="w-12 h-12 text-white" />
          </div>
          <div className="space-y-2">
             <h2 className="text-3xl font-black text-foreground font-display tracking-tight">Access Granted</h2>
             <p className="text-muted-foreground text-sm font-medium leading-relaxed">
               Your identity has been confirmed. You now have root access to the pipeline.
             </p>
          </div>
          <Link href="/dashboard" className="block pt-4">
            <Button size="lg" className="w-full h-14 rounded-2xl text-lg font-black shadow-xl shadow-primary/20 group" rightIcon={<ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}>
               Enter Dashboard
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-destructive/20 bg-destructive/5 rounded-[2rem] overflow-hidden">
      <CardContent className="py-12 px-8 text-center space-y-8">
        <div className="w-20 h-20 mx-auto bg-destructive rounded-3xl flex items-center justify-center shadow-lg shadow-destructive/20">
          <X className="w-10 h-10 text-white" />
        </div>
        <div className="space-y-2">
           <h2 className="text-2xl font-black font-display text-foreground">Protocol Error</h2>
           <p className="text-sm text-muted-foreground font-medium">
             {error || 'Unable to verify your email. The link may have expired.'}
           </p>
        </div>
        <div className="flex flex-col gap-3 pt-4">
          <Link href="/login">
            <Button variant="outline" className="w-full h-12 rounded-xl border-2 font-bold">Sign In</Button>
          </Link>
          <Link href="/forgot-password">
            <Button variant="ghost" className="w-full h-12 rounded-xl text-muted-foreground font-bold">Resend Verification</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="animate-fade-in max-w-md w-full mx-auto">
      <div className="text-center mb-10">
        <Link href="/" className="inline-flex items-center gap-2 mb-6 group transition-transform hover:scale-105">
           <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
              <Video className="w-7 h-7 text-primary-foreground" />
           </div>
           <span className="text-2xl font-black tracking-tight text-foreground font-display">VideoAI</span>
        </Link>
      </div>
      <Suspense fallback={<LoadingState message="Initializing Secure Session" />}>
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}
