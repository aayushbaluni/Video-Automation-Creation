import React from 'react';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Search, Book, MessageCircle, FileText, Zap, Shield, Rocket } from '@/components/ui/icons';
import Link from 'next/link';

export default function HelpPage() {
  const categories = [
    { icon: Rocket, title: 'Getting Started', desc: 'Account setup, first video generation, and basics.', href: '/docs/quick-start' },
    { icon: Zap, title: 'Video Generation', desc: 'Detailed guides on scripting, voices, and rendering.', href: '/docs/pipeline' },
    { icon: Shield, title: 'Account & Billing', desc: 'Manage your subscription, team members, and security.', href: '/help' },
    { icon: Book, title: 'API Documentation', desc: 'Technical guides for integrating VideoAI into your app.', href: '/docs/api/usage' },
    { icon: FileText, title: 'Templates', desc: 'How to use and customize video templates.', href: '/docs/templates' },
    { icon: MessageCircle, title: 'Troubleshooting', desc: 'Solutions to common issues and error messages.', href: '/help' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero */}
      <section className="bg-muted/10 pt-32 pb-20 px-4 border-b border-border/50">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold font-display mb-6">
            How can we help?
          </h1>
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input 
              className="pl-12 h-14 rounded-2xl bg-background border-border shadow-sm text-lg" 
              placeholder="Search for articles, guides, and docs..."
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((cat, i) => (
              <Link href={cat.href} key={i} className="group">
                <Card className="h-full hover:shadow-lg transition-all border-border/50 hover:border-primary/50 cursor-pointer">
                  <CardHeader>
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <cat.icon className="w-6 h-6" />
                    </div>
                    <CardTitle className="font-display text-xl">{cat.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{cat.desc}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-16 px-4 bg-muted/20">
        <div className="max-w-4xl mx-auto text-center">
           <h2 className="text-2xl font-bold font-display mb-4">Still need support?</h2>
           <p className="text-muted-foreground mb-8">
             Our team is available 24/7 to help you with any issues.
           </p>
           <div className="flex justify-center gap-4">
              <Link href="/help">
                <Button size="lg" className="rounded-full">Contact Support</Button>
              </Link>
              <Link href="https://discord.com" target="_blank" rel="noreferrer noopener">
                <Button size="lg" variant="outline" className="rounded-full">Join Discord</Button>
              </Link>
           </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
