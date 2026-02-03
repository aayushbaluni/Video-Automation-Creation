import React from 'react';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, Zap, Bug, Settings, ArrowUpRight } from '@/components/ui/icons';

export default function ChangelogPage() {
  const changes = [
    {
      version: 'v2.1.0',
      date: 'January 28, 2026',
      title: 'Enhanced Voice Synthesis & 4K Rendering',
      type: 'Feature',
      description: 'We have upgraded our audio engine to support 12 new ultra-realistic voices with emotional control. Additionally, 4K rendering is now available for Pro users.',
      items: [
        'Added 12 new neural voices',
        'Enabled 4K (2160p) rendering support',
        'Improved lip-sync accuracy by 40%',
        'Fixed audio normalization issues'
      ]
    },
    {
      version: 'v2.0.5',
      date: 'January 15, 2026',
      title: 'YouTube Shorts Auto-Scheduler',
      type: 'Improvement',
      description: 'The new auto-scheduler algorithm now analyzes optimal posting times for your specific audience demographics.',
      items: [
        'Smart scheduling algorithm',
        'Bulk upload allows up to 50 videos',
        'Custom thumbnail selector update'
      ]
    },
    {
      version: 'v2.0.0',
      date: 'January 1, 2026',
      title: 'Pipeline 2.0 Launch',
      type: 'Major',
      description: 'A complete rewrite of our core video generation engine. Faster, cheaper, and higher quality.',
      items: [
        '5x faster generation speeds',
        'New dashboard UI',
        'API rate limits increased',
        'Team collaboration features'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="mb-16 text-center sm:text-left">
            <h1 className="text-4xl font-bold font-display mb-4">Changelog</h1>
            <p className="text-lg text-muted-foreground">
              New updates and improvements to VideoAI.
            </p>
          </div>

          <div className="relative border-l border-border/50 ml-4 sm:ml-0 space-y-16">
            {changes.map((change, i) => (
              <div key={i} className="relative pl-8 sm:pl-12">
                {/* Dot */}
                <div className="absolute -left-1.5 top-2 w-3 h-3 rounded-full bg-primary ring-4 ring-background" />
                
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-4 mb-4">
                   <div className="font-mono text-sm text-muted-foreground min-w-[120px]">
                      {change.date}
                   </div>
                   <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h2 className="text-2xl font-bold font-display">{change.title}</h2>
                        <Badge variant="secondary" className="font-mono text-xs">
                          {change.version}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground mb-6 leading-relaxed">
                        {change.description}
                      </p>
                      <Card className="bg-card/30 border-border/50">
                        <CardContent className="p-6">
                           <ul className="space-y-3">
                              {change.items.map((item, j) => (
                                <li key={j} className="flex items-start gap-3 text-sm">
                                  <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                                  <span className="text-foreground/90">{item}</span>
                                </li>
                              ))}
                           </ul>
                        </CardContent>
                      </Card>
                   </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
