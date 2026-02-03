import React from 'react';
import { Video, Shield, Zap, Globe } from '@/components/ui/icons';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full flex bg-background">
      {/* Left: Form Area */}
      <div className="w-full lg:w-[45%] flex flex-col justify-between p-6 lg:p-12 xl:p-16 relative z-10 bg-background">
        <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
          {children}
        </div>
        
        <footer className="mt-8 text-center text-xs text-muted-foreground/60 font-medium">
          &copy; {new Date().getFullYear()} VideoAI Pipeline. Secure Enterprise Access.
        </footer>
      </div>

      {/* Right: Visual Area (Hidden on mobile) */}
      <div className="hidden lg:flex flex-1 relative bg-background-secondary text-foreground overflow-hidden flex-col justify-between p-16">
        {/* Abstract Background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-primary/10 via-background-secondary to-background-secondary z-0" />
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] z-0" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-info/10 rounded-full blur-[100px] z-0" />

        {/* Content */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 mb-8 bg-foreground/5 backdrop-blur-sm border border-foreground/10 px-4 py-2 rounded-full">
             <Video className="w-4 h-4 text-primary" />
             <span className="text-sm font-medium tracking-wide">VideoAI Platform 2.0</span>
          </div>
          <h1 className="text-5xl font-display font-bold leading-tight tracking-tight mb-6">
            Transform ideas into <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-info">cinematic reality.</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
            The world&apos;s most advanced autonomous video pipeline. Generate scripts, voiceovers, and visuals in seconds.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="relative z-10 grid grid-cols-2 gap-6 mt-12">
          <div className="bg-foreground/5 backdrop-blur-md border border-foreground/10 p-6 rounded-2xl">
             <Zap className="w-6 h-6 text-warning mb-4" />
             <h3 className="font-bold mb-1">Instant Generation</h3>
             <p className="text-sm text-muted-foreground">From prompt to production in under 60 seconds.</p>
          </div>
          <div className="bg-foreground/5 backdrop-blur-md border border-foreground/10 p-6 rounded-2xl">
             <Globe className="w-6 h-6 text-info mb-4" />
             <h3 className="font-bold mb-1">Global Reach</h3>
             <p className="text-sm text-muted-foreground">Auto-translation and multi-language voice support.</p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-muted-foreground/60 mt-12">
           <Shield className="w-4 h-4" />
           <span>End-to-end encrypted • SOC2 Compliant • 99.9% Uptime</span>
        </div>
      </div>
    </div>
  );
}
