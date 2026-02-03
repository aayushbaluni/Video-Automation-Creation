'use client';

import React, { Component, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, ShieldAlert } from '@/components/ui/icons';
import { Button, Card, CardContent } from '@/components/ui';
import { cn } from '@/lib/utils';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  handleGoHome = () => {
    if (typeof window !== 'undefined') {
      window.location.href = '/dashboard';
    }
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-[500px] flex items-center justify-center p-6 animate-fade-in">
          <Card className="max-w-md w-full border-2 border-destructive/20 shadow-2xl rounded-[2rem] overflow-hidden">
            <div className="h-2 bg-destructive w-full" />
            <CardContent className="pt-12 pb-12 px-8 text-center space-y-8">
              <div className="relative inline-block">
                 <div className="absolute inset-0 bg-destructive/20 blur-3xl rounded-full scale-150 animate-pulse" />
                 <div className="relative w-20 h-20 bg-destructive rounded-[2rem] flex items-center justify-center mx-auto shadow-xl">
                    <ShieldAlert className="w-10 h-10 text-white" />
                 </div>
              </div>
              
              <div className="space-y-2">
                <h2 className="text-2xl font-black font-display text-foreground tracking-tight">System Interruption</h2>
                <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                  An unhandled exception occurred in the pipeline. All operations have been halted for safety.
                </p>
              </div>
              
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="p-4 bg-muted rounded-2xl border border-border text-left overflow-hidden">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Error Stack</p>
                  <p className="text-[10px] font-mono text-destructive break-all leading-tight">
                    {this.state.error.message}
                  </p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <Button
                  onClick={this.handleRetry}
                  className="flex-1 rounded-xl h-12 font-bold shadow-lg shadow-primary/20"
                  leftIcon={<RefreshCw className="w-4 h-4" />}
                >
                  Restart Flow
                </Button>
                <Button
                  variant="outline"
                  onClick={this.handleGoHome}
                  className="flex-1 rounded-xl h-12 border-2 font-bold"
                  leftIcon={<Home className="w-4 h-4" />}
                >
                  Return Root
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

interface ErrorFallbackProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorFallback({ message = 'Interruption occurred', onRetry }: ErrorFallbackProps) {
  return (
    <div className="p-8 text-center bg-destructive/5 border-2 border-destructive/10 rounded-[2rem] animate-fade-in">
      <div className="w-14 h-14 bg-destructive rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-destructive/10">
        <AlertTriangle className="w-7 h-7 text-white" />
      </div>
      <p className="text-sm font-bold text-foreground mb-6 font-display">{message}</p>
      {onRetry && (
        <Button
          size="default"
          variant="outline"
          onClick={onRetry}
          className="rounded-xl border-2 font-bold px-6"
          leftIcon={<RefreshCw className="w-4 h-4" />}
        >
          Retry Pipeline
        </Button>
      )}
    </div>
  );
}

export default ErrorBoundary;
