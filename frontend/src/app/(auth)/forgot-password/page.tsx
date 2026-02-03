'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft, CheckCircle2, Video, Key, Sparkles } from '@/components/ui/icons';
import { Button, Input, Card, CardContent, Alert } from '@/components/ui';
import { authApi, ApiError } from '@/lib/api-client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await authApi.forgotPassword(email);
      setIsSubmitted(true);
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="animate-fade-in max-w-md w-full mx-auto">
        <Card className="border-2 border-success/20 shadow-2xl rounded-[2rem] overflow-hidden">
          <div className="h-2 bg-success w-full" />
          <CardContent className="pt-12 pb-12 px-8 text-center space-y-6">
            <div className="w-20 h-20 mx-auto bg-success rounded-3xl flex items-center justify-center shadow-lg shadow-success/20">
              <CheckCircle2 className="w-10 h-10 text-white" />
            </div>
            <div className="space-y-2">
               <h2 className="text-2xl font-black text-foreground font-display tracking-tight">Transmission Sent</h2>
               <p className="text-muted-foreground text-sm font-medium leading-relaxed px-4">
                 If <span className="text-foreground font-bold">{email}</span> is in our vault, you will receive a reset link shortly.
               </p>
            </div>
            <div className="pt-4">
               <Link href="/login">
                 <Button variant="outline" className="w-full rounded-2xl h-14 border-2 font-bold" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                   Return to Entry
                 </Button>
               </Link>
            </div>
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
        <h1 className="text-3xl font-black text-foreground font-display">Vault Recovery</h1>
        <p className="mt-2 text-muted-foreground font-medium">Reset your secure access credentials.</p>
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
              label="Account Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              leftIcon={<Mail className="w-5 h-5" />}
              required
              autoComplete="email"
              autoFocus
              className="h-12 bg-muted/30 border-2"
            />

            <Button
              type="submit"
              className="w-full h-14 rounded-2xl text-lg font-black shadow-xl shadow-primary/20 group"
              isLoading={isLoading}
              rightIcon={<Key className="w-5 h-5" />}
            >
              Request Reset Link
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-8 text-center text-sm font-medium">
        <Link
          href="/login"
          className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-2 uppercase tracking-widest text-[10px] font-black"
        >
          <ArrowLeft className="w-3 h-3" />
          Back to Login
        </Link>
      </p>
    </div>
  );
}
