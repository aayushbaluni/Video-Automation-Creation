'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Video,
  Zap,
  Key,
  BarChart3,
  Youtube,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Play,
  Layers,
  Shield,
  Clock,
  Globe,
  Users,
  Star,
  Check,
  Cpu,
  Code2,
  Share2,
  Workflow,
  MessageSquare,
  Terminal
} from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { useAuth } from '@/contexts/auth-context';

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-background selection:bg-primary/20 selection:text-primary">
      <Header />

      {/* Hero Section */}
      <section className="relative pt-16 sm:pt-24 md:pt-32 pb-16 sm:pb-24 md:pb-32 overflow-hidden lg:pt-48">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/10 blur-[120px] rounded-full opacity-50 mix-blend-screen" />
          <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-accent/5 blur-[100px] rounded-full opacity-30" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-primary text-sm font-medium mb-8 animate-fade-in">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Pipeline 2.0 is now live
          </div>
          
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-foreground tracking-tight font-display max-w-5xl mx-auto animate-slide-up mb-8">
            The Infrastructure for <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-accent">Automated Video</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto animate-slide-up mb-12 leading-relaxed" style={{ animationDelay: '0.1s' }}>
            Scale your content production with enterprise-grade AI. 
            Script, voice, and render millions of videos via our API or dashboard.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link href={isAuthenticated ? '/dashboard/generate' : '/register'}>
              <Button size="lg" className="h-14 px-8 rounded-full text-lg shadow-xl shadow-primary/25 bg-primary hover:bg-primary/90 transition-all hover:scale-105">
                Start Generating
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/docs">
              <Button size="lg" variant="outline" className="h-14 px-8 rounded-full text-lg border-2 hover:bg-muted/50 transition-all">
                <Code2 className="w-5 h-5 mr-2 text-muted-foreground" />
                Read the Docs
              </Button>
            </Link>
          </div>

          {/* Code/Preview Hybrid Mockup */}
          <div className="mt-12 sm:mt-16 md:mt-24 relative max-w-6xl mx-auto animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="relative rounded-3xl border border-border/40 bg-card/40 backdrop-blur-xl shadow-2xl overflow-hidden group">
              <div className="flex items-center justify-between px-6 py-4 border-b border-border/40 bg-muted/20">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-destructive/40 group-hover:bg-destructive/60 transition-colors" />
                  <div className="w-3 h-3 rounded-full bg-warning/40 group-hover:bg-warning/60 transition-colors" />
                  <div className="w-3 h-3 rounded-full bg-success/40 group-hover:bg-success/60 transition-colors" />
                </div>
                <div className="text-xs font-mono text-muted-foreground flex items-center gap-2">
                  <Shield className="w-3 h-3" />
                  video-pipeline.ts
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2">
                {/* Code Side */}
                <div className="p-6 sm:p-8 md:p-10 font-mono text-xs sm:text-sm text-left overflow-x-auto bg-card/60 border-b lg:border-b-0 lg:border-r border-border/40">
                  <div className="space-y-4">
                    <div className="text-muted-foreground/60">{'// Initialize the pipeline'}</div>
                    <div className="text-foreground/90">
                      <span className="text-primary">const</span> video = <span className="text-primary">await</span> pipeline.create({'{'}
                      <div className="pl-4">
                        topic: <span className="text-success/80">&apos;Future of AI&apos;</span>,
                        <div className="text-muted-foreground/60">{'// Auto-select best voice model'}</div>
                        voice: <span className="text-success/80">&apos;auto&apos;</span>,
                        duration: <span className="text-warning/80">60</span>,
                        format: <span className="text-success/80">&apos;shorts&apos;</span>
                      </div>
                      {'}'});
                    </div>
                    <div className="text-muted-foreground/60 pt-4">{'// Deploy to channels'}</div>
                    <div className="text-foreground/90">
                      <span className="text-primary">await</span> video.deploy({'{'}
                      <div className="pl-4">
                        channels: [<span className="text-success/80">&apos;youtube&apos;</span>, <span className="text-success/80">&apos;tiktok&apos;</span>],
                        schedule: <span className="text-success/80">&apos;optimal&apos;</span>
                      </div>
                      {'}'});
                    </div>
                  </div>
                </div>
                {/* Visual Side */}
                <div className="p-4 bg-muted/5">
                  <div className="aspect-video bg-background/40 rounded-2xl relative overflow-hidden group/preview cursor-pointer border border-white/5">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-30 group-hover/preview:opacity-50 transition-opacity duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                    <div className="absolute bottom-8 left-8 right-8">
                      <div className="flex items-center gap-3 mb-4">
                        <Badge className="bg-primary/80 hover:bg-primary text-primary-foreground border-none shadow-lg shadow-primary/20 backdrop-blur-xl">
                          <Sparkles className="w-3 h-3 mr-1" /> Generating
                        </Badge>
                        <Badge variant="outline" className="bg-background/40 backdrop-blur-xl text-foreground border-white/5">
                          00:45 / 01:00
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="h-4 bg-foreground/10 rounded-full w-3/4 animate-pulse" />
                        <div className="h-4 bg-foreground/10 rounded-full w-1/2 animate-pulse" style={{ animationDelay: '0.1s' }} />
                      </div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                       <div className="w-16 h-16 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center group-hover/preview:scale-110 transition-all duration-300 shadow-2xl">
                          <Play className="w-6 h-6 text-foreground fill-foreground" />
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted By */}
      <section className="py-12 border-y border-border/50 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-8">
            Powering next-gen media companies
          </p>
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-20 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
            {['Acme Corp', 'GlobalMedia', 'TechFlow', 'CreatorLabs', 'StreamLine'].map((brand) => (
              <div key={brand} className="text-xl font-bold font-display text-foreground flex items-center gap-2">
                <div className="w-6 h-6 bg-foreground rounded-full" />
                {brand}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="py-32 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl sm:text-5xl font-bold font-display mb-6">Why VideoAI?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Traditional video production is slow, expensive, and hard to scale. We fix that.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
             <div className="group text-center p-10 rounded-[2.5rem] bg-muted/10 border border-border/40 hover:bg-muted/20 hover:border-primary/20 transition-all duration-300">
                <div className="w-20 h-20 mx-auto bg-primary/10 rounded-3xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-primary/5">
                   <Zap className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-4 font-display">Lightning Fast</h3>
                <p className="text-muted-foreground leading-relaxed">Generate complete videos in minutes, not days. Parallel processing ensures high throughput.</p>
             </div>
             <div className="group text-center p-6 sm:p-8 md:p-10 rounded-[2.5rem] bg-muted/10 border border-border/40 hover:bg-muted/20 hover:border-accent/20 transition-all duration-300">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-accent/10 rounded-3xl flex items-center justify-center mb-6 sm:mb-8 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-accent/5">
                   <BarChart3 className="w-8 h-8 sm:w-10 sm:h-10 text-accent" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 font-display">From One to Millions</h3>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">Auto-scaling infrastructure handles single videos or batch jobs of millions. No capacity planning required.</p>
             </div>
             <div className="group text-center p-6 sm:p-8 md:p-10 rounded-[2.5rem] bg-muted/10 border border-border/40 hover:bg-muted/20 hover:border-success/20 transition-all duration-300">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-success/10 rounded-3xl flex items-center justify-center mb-6 sm:mb-8 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-success/5">
                   <Star className="w-8 h-8 sm:w-10 sm:h-10 text-success" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 font-display">Production-Grade Assets</h3>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">ElevenLabs voice clones, Pexels stock library, Flux AI imagery, and FFmpeg rendering—all integrated, no external tools.</p>
             </div>
          </div>
        </div>
      </section>

      {/* How it Works - Step by Step */}
      <section id="how-it-works" className="py-16 sm:py-24 md:py-32 bg-muted/5 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="mb-12 sm:mb-16 md:mb-20">
              <Badge variant="outline" className="mb-4">Workflow</Badge>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display mb-6">From Idea to Upload</h2>
              <p className="text-base sm:text-lg text-muted-foreground max-w-2xl">
                 Our automated pipeline handles every step of the production process.
              </p>
           </div>
           
           <div className="space-y-8 sm:space-y-12 md:space-y-16 lg:space-y-24">
              {/* Step 1 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-12 items-center">
                 <div className="order-2 md:order-1">
                    <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-border mb-4 sm:mb-6">01</div>
                    <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Topic & Research</h3>
                    <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-4 sm:mb-6 leading-relaxed">
                       Enter a simple topic or keyword. Our AI agents use Perplexity to research the latest facts, trends, and data to ensure your content is accurate and engaging.
                    </p>
                    <ul className="space-y-3">
                       <li className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Real-time web browsing</span></li>
                       <li className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Fact verification</span></li>
                       <li className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Trend analysis</span></li>
                    </ul>
                 </div>
                 <div className="order-1 md:order-2 bg-background border border-border rounded-2xl p-2 shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500">
                    <Image src="https://images.unsplash.com/photo-1555421689-d68471e189f2?q=80&w=1000&auto=format&fit=crop" alt="Research" className="rounded-xl w-full h-[300px] object-cover" width={1000} height={300} />
                 </div>
              </div>

              {/* Step 2 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-12 items-center">
                 <div className="order-1 bg-background border border-border rounded-2xl p-2 shadow-2xl -rotate-3 hover:rotate-0 transition-transform duration-500">
                    <Image src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=1000&auto=format&fit=crop" alt="Production" className="rounded-xl w-full h-[300px] object-cover" width={1000} height={300} />
                 </div>
                 <div className="order-2">
                    <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-border mb-4 sm:mb-6">02</div>
                    <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Script & Synthesis</h3>
                    <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-4 sm:mb-6 leading-relaxed">
                       We generate a viral-optimized script and synthesize it using ultra-realistic voice clones. Music and sound effects are automatically synced to the pacing.
                    </p>
                    <ul className="space-y-3">
                       <li className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>GPT-4 script generation</span></li>
                       <li className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>ElevenLabs voice cloning</span></li>
                       <li className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Smart audio ducking</span></li>
                    </ul>
                 </div>
              </div>

              {/* Step 3 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-12 items-center">
                 <div className="order-2 md:order-1">
                    <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-border mb-4 sm:mb-6">03</div>
                    <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Visuals & Render</h3>
                    <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-4 sm:mb-6 leading-relaxed">
                       The engine selects the perfect stock footage or generates AI imagery to match every scene. Finally, it renders in up to 4K resolution.
                    </p>
                    <ul className="space-y-3">
                       <li className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Flux AI Image Generation</span></li>
                       <li className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Premium Stock Library</span></li>
                       <li className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Cloud Rendering Farm</span></li>
                    </ul>
                 </div>
                 <div className="order-1 md:order-2 bg-background border border-border rounded-2xl p-2 shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500">
                    <Image src="https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=1000&auto=format&fit=crop" alt="Render" className="rounded-xl w-full h-[300px] object-cover" width={1000} height={300} />
                 </div>
              </div>
           </div>
        </div>
      </section>

      {/* Bento Grid Features */}
      <section id="features" className="py-16 sm:py-24 md:py-32 px-4 relative overflow-hidden bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 sm:mb-16 md:mb-24 max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-foreground font-display mb-6">
              Production Grade <br />
              <span className="text-muted-foreground">Without the Studio</span>
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              We&apos;ve abstracted the complexities of video production into a simple, 
              developer-friendly API and dashboard.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 auto-rows-[350px]">
            {/* Card 1: Large Span */}
            <Card className="md:col-span-2 relative overflow-hidden group border-border/40 bg-card/40 hover:border-primary/30 transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardContent className="h-full p-6 sm:p-8 md:p-10 flex flex-col justify-between relative z-10">
                <div>
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 sm:mb-8 text-primary group-hover:scale-110 transition-transform">
                    <Workflow className="w-6 h-6 sm:w-8 sm:h-8" />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold mb-3 font-display">End-to-End Automation</h3>
                  <p className="text-muted-foreground max-w-lg text-sm sm:text-base md:text-lg">
                    From topic research to YouTube upload. Our pipeline handles script generation, voice synthesis, asset selection, and rendering.
                  </p>
                </div>
                <div className="flex flex-wrap gap-4 mt-8">
                  {['Script', 'Voice', 'Visuals', 'Edit', 'Upload'].map((step, i) => (
                    <div key={step} className="flex items-center gap-2 text-sm font-mono text-muted-foreground/80">
                      <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.5)]" />
                      {step}
                      {i < 4 && <ArrowRight className="w-3 h-3 opacity-30" />}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Card 2: Vertical */}
            <Card className="md:row-span-2 relative overflow-hidden group border-border/40 bg-card/40 hover:border-accent/30 transition-all duration-300">
              <CardContent className="h-full p-6 sm:p-8 md:p-10 flex flex-col relative z-10">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-accent/10 rounded-2xl flex items-center justify-center mb-6 sm:mb-8 text-accent group-hover:scale-110 transition-transform">
                   <Cpu className="w-6 h-6 sm:w-8 sm:h-8" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold mb-3 font-display">Intelligent Research</h3>
                <p className="text-muted-foreground text-sm sm:text-base md:text-lg mb-6 sm:mb-8 md:mb-10 leading-relaxed">
                  Powered by Perplexity and specialized LLMs to ensure factual accuracy and high engagement.
                </p>
                <div className="flex-1 bg-muted/20 rounded-2xl p-6 border border-border/40 relative overflow-hidden">
                   <div className="space-y-4">
                      <div className="h-3 bg-muted-foreground/10 rounded-full w-3/4 animate-pulse" />
                      <div className="h-3 bg-muted-foreground/10 rounded-full w-full animate-pulse delay-75" />
                      <div className="h-3 bg-muted-foreground/10 rounded-full w-5/6 animate-pulse delay-150" />
                      <div className="h-3 bg-muted-foreground/10 rounded-full w-4/5 animate-pulse delay-300" />
                   </div>
                   <div className="absolute bottom-6 right-6 text-sm font-mono text-primary flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      Analysis Complete
                   </div>
                </div>
              </CardContent>
            </Card>

            {/* Card 3: Standard */}
            <Card className="relative overflow-hidden group border-border/40 bg-card/40 hover:border-success/30 transition-all duration-300">
              <CardContent className="h-full p-6 sm:p-8 md:p-10 flex flex-col justify-between relative z-10">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-success/10 rounded-2xl flex items-center justify-center mb-6 sm:mb-8 text-success group-hover:scale-110 transition-transform">
                   <Globe className="w-6 h-6 sm:w-8 sm:h-8" />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold mb-3 font-display">Global CDN</h3>
                  <p className="text-muted-foreground text-sm sm:text-base">
                    Content distributed instantly across worldwide edge networks.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Card 4: Standard */}
            <Card className="relative overflow-hidden group border-border/40 bg-card/40 hover:border-warning/30 transition-all duration-300">
              <CardContent className="h-full p-10 flex flex-col justify-between relative z-10">
                <div className="w-14 h-14 bg-warning/10 rounded-2xl flex items-center justify-center mb-8 text-warning group-hover:scale-110 transition-transform">
                   <Key className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold mb-3 font-display">Secure Vault</h3>
                  <p className="text-muted-foreground text-base">
                    Enterprise-grade encryption for your API keys and generated assets.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Integrations Teaser */}
      <section className="py-24 bg-muted/10 border-y border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
           <h2 className="text-3xl font-bold font-display mb-8">Integrated with your stack</h2>
           <div className="flex flex-wrap justify-center gap-4 sm:gap-6 mb-8 sm:mb-12">
              {[Youtube, Globe, Share2, MessageSquare, Terminal].map((Icon, i) => (
                 <div key={i} className="w-20 h-20 bg-background rounded-2xl shadow-sm border border-border flex items-center justify-center">
                    <Icon className="w-8 h-8 text-muted-foreground" />
                 </div>
              ))}
              <div className="w-20 h-20 bg-background rounded-2xl shadow-sm border border-border flex items-center justify-center">
                 <span className="text-xl font-bold text-muted-foreground">+20</span>
              </div>
           </div>
           <Link href="/integrations">
              <Button variant="outline" size="lg" className="rounded-full">View All Integrations</Button>
           </Link>
        </div>
      </section>

      {/* Stats / Impact Section */}
      <section className="py-12 sm:py-16 md:py-24 bg-foreground text-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 md:gap-12">
            {[
              { label: 'Videos Generated', value: '2.5M+' },
              { label: 'Creator Revenue', value: '$10M+' },
              { label: 'Rendering Uptime', value: '99.99%' },
              { label: 'Avg Generation Time', value: '<60s' },
            ].map((stat) => (
              <div key={stat.label} className="text-center group cursor-default">
                <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold font-display mb-2 group-hover:text-primary transition-colors">
                  {stat.value}
                </div>
                <div className="text-background/60 font-medium uppercase tracking-wider text-xs sm:text-sm">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing / CTA */}
      <section id="pricing" className="py-16 sm:py-24 md:py-32 px-4 relative">
        <div className="max-w-4xl mx-auto text-center mb-12 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display mb-6">Start Scaling Today</h2>
          <p className="text-base sm:text-lg text-muted-foreground">
            Transparent pricing for teams of all sizes. No hidden rendering fees.
          </p>
        </div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-12">
            {/* Free Tier */}
            <Card className="p-8 sm:p-10 md:p-12 border-border/40 bg-card/40 backdrop-blur-xl hover:border-primary/20 transition-all duration-300 rounded-[2.5rem]">
               <h3 className="text-2xl sm:text-3xl font-bold font-display mb-3">Creator</h3>
               <div className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 sm:mb-8">$0 <span className="text-lg sm:text-xl font-normal text-muted-foreground">/mo</span></div>
               <p className="text-muted-foreground text-base sm:text-lg mb-8 sm:mb-10">Perfect for experimenting and hobbyists.</p>
               <ul className="space-y-4 sm:space-y-6 mb-10 sm:mb-12">
                  {['3 AI Videos / month', '720p Rendering', 'Standard Voices', 'Watermarked'].map(feature => (
                     <li key={feature} className="flex items-center gap-3 sm:gap-4 text-sm sm:text-base">
                        <Check className="w-4 h-4 sm:w-5 sm:h-5 text-primary flex-shrink-0" /> {feature}
                     </li>
                  ))}
               </ul>
               <Link href="/register">
                  <Button variant="outline" className="w-full h-14 rounded-2xl border-2 font-bold text-lg">Get Started</Button>
               </Link>
            </Card>

            {/* Pro Tier */}
            <Card className="p-8 sm:p-10 md:p-12 border-primary/50 shadow-2xl shadow-primary/10 bg-card/60 backdrop-blur-xl relative overflow-hidden rounded-[2.5rem]">
               <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs sm:text-sm font-bold px-4 sm:px-6 py-2 rounded-bl-3xl">POPULAR</div>
               <h3 className="text-2xl sm:text-3xl font-bold font-display mb-3">Pro</h3>
               <div className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 sm:mb-8">$29 <span className="text-lg sm:text-xl font-normal text-muted-foreground">/mo</span></div>
               <p className="text-muted-foreground text-base sm:text-lg mb-8 sm:mb-10">For serious creators scaling their channels.</p>
               <ul className="space-y-4 sm:space-y-6 mb-10 sm:mb-12">
                  {['Unlimited AI Videos', '4K Rendering', 'Ultra-Realistic Voices', 'No Watermark', 'Priority Support'].map(feature => (
                     <li key={feature} className="flex items-center gap-3 sm:gap-4 text-sm sm:text-base font-medium">
                        <Check className="w-4 h-4 sm:w-5 sm:h-5 text-primary flex-shrink-0" /> {feature}
                     </li>
                  ))}
               </ul>
               <Link href="/register">
                  <Button className="w-full h-14 rounded-2xl text-xl font-bold shadow-xl shadow-primary/20">Start Free Trial</Button>
               </Link>
            </Card>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}
