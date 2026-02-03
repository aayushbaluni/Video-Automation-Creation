'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Helper function to check if a link is active
  const isLinkActive = (href: string) => {
    if (href === '/docs') {
      // Exact match for root docs page
      return pathname === '/docs';
    }
    return pathname === href || pathname.startsWith(href + '/');
  };

  // Helper function to check if any child in a section is active
  const hasActiveChild = (items: { href: string }[]) => {
    return items.some(item => isLinkActive(item.href));
  };

  // Sidebar navigation items - missing routes will navigate to 404 gracefully
  const sidebarItems = [
    {
      title: 'Getting Started',
      items: [
        { title: 'Introduction', href: '/docs' },
        { title: 'Quick Start', href: '/docs/quick-start' },
        { title: 'Installation', href: '/docs/installation' },
      ]
    },
    {
      title: 'Core Concepts',
      items: [
        { title: 'Pipeline', href: '/docs/pipeline' },
        { title: 'Templates', href: '/docs/templates' },
        { title: 'Voices', href: '/docs/voices' },
      ]
    },
    {
      title: 'API Reference',
      items: [
        { title: 'Authentication', href: '/docs/api/auth' },
        { title: 'Video Generation', href: '/docs/api/video' },
        { title: 'API Keys', href: '/docs/api/keys' },
        { title: 'Usage Stats', href: '/docs/api/usage' },
        { title: 'Webhooks', href: '/docs/api/webhooks' },
        { title: 'Error Codes', href: '/docs/api/errors' },
      ]
    },
    {
      title: 'Features',
      items: [
        { title: 'S3 Storage', href: '/docs/features/s3-storage' },
        { title: 'MCP Integration', href: '/docs/features/mcp' },
        { title: 'YouTube Upload', href: '/docs/features/youtube' },
        { title: 'Captions & Styles', href: '/docs/features/captions' },
      ]
    },
    {
      title: 'Guides',
      items: [
        { title: 'Best Practices', href: '/docs/guides/best-practices' },
        { title: 'Rate Limits', href: '/docs/guides/rate-limits' },
        { title: 'Frontend Integration', href: '/docs/guides/frontend' },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 max-w-screen-2xl items-center px-6">
          <Link href="/" className="mr-8 flex items-center space-x-2">
            <span className="font-bold text-lg font-display">VideoAI</span>
          </Link>
          <nav className="flex items-center gap-8 text-sm font-medium">
             <Link href="/docs" className="transition-colors hover:text-foreground text-foreground">Documentation</Link>
             <Link href="/docs/api/auth" className="transition-colors hover:text-foreground text-muted-foreground">API Reference</Link>
             <Link href="/help" className="transition-colors hover:text-foreground text-muted-foreground">Help</Link>
          </nav>
          <div className="ml-auto flex items-center gap-3">
             <Button variant="outline" size="sm">Log in</Button>
             <Button size="sm">Get API Key</Button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Sidebar */}
        <aside className="hidden lg:block w-64 border-r border-border/40 bg-background-secondary">
          <ScrollArea className="h-[calc(100vh-4rem)]">
            <nav className="py-8 px-6">
              <div className="space-y-8">
                {sidebarItems.map((group, i) => {
                  const sectionHasActiveChild = hasActiveChild(group.items);
                  return (
                    <div key={i} className="space-y-3">
                      <h4 className={`text-xs font-bold uppercase tracking-wider mb-3 transition-colors ${
                        sectionHasActiveChild ? 'text-foreground' : 'text-muted-foreground'
                      }`}>
                        {group.title}
                      </h4>
                      <div className="space-y-1">
                        {group.items.map((item, j) => {
                          const isActive = isLinkActive(item.href);
                          return (
                            <Link
                              key={j}
                              href={item.href}
                              className={`group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-all duration-150 relative ${
                                isActive
                                  ? 'bg-primary/10 text-primary font-semibold border-l-2 border-primary'
                                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                              }`}
                            >
                              {item.title}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </nav>
          </ScrollArea>
        </aside>
        
        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto py-12 px-8">
            {children || null}
          </div>
        </main>
      </div>
    </div>
  );
}
