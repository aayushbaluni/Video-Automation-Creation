import React from 'react';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, Youtube, Twitter, Instagram, Facebook, Twitch, Chrome, Slack, Github, LinkIcon, ArrowRight } from '@/components/ui/icons';
import Link from 'next/link';

export default function IntegrationsPage() {
  function VideoIcon(props: any) {
    return (
      <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
        <rect x="2" y="6" width="14" height="12" rx="2" />
      </svg>
    )
  }

  const integrations = [
    { name: 'YouTube', category: 'Social', icon: Youtube, description: 'Auto-publish generated videos to your YouTube channel.', status: 'Live' },
    { name: 'TikTok', category: 'Social', icon: VideoIcon, description: 'Direct publishing to TikTok with auto-captioning.', status: 'Live' },
    { name: 'Instagram', category: 'Social', icon: Instagram, description: 'Schedule Reels and Stories directly from dashboard.', status: 'Beta' },
    { name: 'Twitter / X', category: 'Social', icon: Twitter, description: 'Post video snippets and threads automatically.', status: 'Live' },
    { name: 'Slack', category: 'Notification', icon: Slack, description: 'Get notified when video generation completes.', status: 'Live' },
    { name: 'Discord', category: 'Notification', icon: LinkIcon, description: 'Send video links to Discord channels.', status: 'Live' },
    { name: 'Google Drive', category: 'Storage', icon: Chrome, description: 'Backup all generated assets to Drive.', status: 'Soon' },
    { name: 'Dropbox', category: 'Storage', icon: LinkIcon, description: 'Sync video files to your Dropbox folder.', status: 'Soon' },
    { name: 'Zapier', category: 'Automation', icon: LinkIcon, description: 'Connect with 5000+ apps via webhooks.', status: 'Beta' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero */}
      <section className="pt-32 pb-16 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <Badge className="mb-6" variant="outline">Ecosystem</Badge>
          <h1 className="text-4xl md:text-6xl font-bold font-display tracking-tight mb-6">
            Connect Your Workflow
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-12">
            Seamlessly integrate VideoAI with your favorite tools. 
            Automate distribution, storage, and notifications.
          </p>
          
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input 
              placeholder="Search integrations..." 
              className="pl-10 h-12 rounded-full bg-muted/30 border-border/50 focus:bg-background transition-colors"
            />
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="pb-32 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {integrations.map((item) => (
              <Link href="/docs" key={item.name} className="group">
                <Card className="h-full border-border/50 bg-card/50 hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/5">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <div className="w-12 h-12 rounded-xl bg-background border border-border/50 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <item.icon className="w-6 h-6 text-foreground" />
                      </div>
                      <Badge variant={item.status === 'Live' ? 'default' : 'secondary'}>
                        {item.status}
                      </Badge>
                    </div>
                    <CardTitle className="font-display">{item.name}</CardTitle>
                    <CardDescription>{item.category}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      {item.description}
                    </p>
                    <div className="flex items-center text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0">
                      Learn more <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
