'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/sidebar';
import { useAuth } from '@/contexts/auth-context';
import { PageLoader } from '@/components/ui';
import { ErrorBoundary } from '@/components/error-boundary';
import { cn } from '@/lib/utils';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background selection:bg-primary/10 selection:text-primary">
      <Sidebar />
      <main className="lg:pl-[calc(18rem+2rem)] min-h-screen flex flex-col transition-all duration-normal ease-in-out">
        <div className="flex-1 p-6 lg:p-12 pt-24 lg:pt-16 max-w-7xl w-full mx-auto relative">
          {/* Subtle background glow - removed animate-pulse to prevent blinking */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full -z-10 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent/5 blur-[100px] rounded-full -z-10 pointer-events-none" />
          
          <ErrorBoundary>
            <div className="animate-fade-in">
              {children}
            </div>
          </ErrorBoundary>
        </div>

        {/* Dash Footer */}
        <footer className="px-8 lg:px-16 py-10 border-t border-border/40 mt-auto bg-muted/5">
           <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/30">
              <div className="flex items-center gap-6">
                 <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    <span>v3.0.0-PRO</span>
                 </div>
                 <span className="w-1 h-1 bg-border/40 rounded-full" />
                 <span>Pipeline Status: Optimal</span>
              </div>
              <p>&copy; {new Date().getFullYear()} VideoAI Pipeline.</p>
           </div>
        </footer>
      </main>
    </div>
  );
}
