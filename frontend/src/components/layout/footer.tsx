import React from 'react';
import Link from 'next/link';
import { Video, Github, Twitter, Linkedin, Youtube, Heart } from '@/components/ui/icons';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-muted/10 border-t border-border/40 pt-12 sm:pt-16 md:pt-20 pb-8 sm:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 md:gap-12 mb-12 sm:mb-14 md:mb-16">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-6 group">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-105 transition-transform">
                <Video className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-lg sm:text-xl font-bold tracking-tight text-foreground font-display">
                VideoAI
              </span>
            </Link>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6 sm:mb-8 max-w-sm">
              The enterprise standard for automated video generation. Script,
              voice, and render millions of videos via our API or dashboard.
            </p>
            <div className="flex items-center gap-4">
              {[
                { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
                { icon: Github, href: 'https://github.com', label: 'GitHub' },
                { icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
                { icon: Youtube, href: 'https://youtube.com', label: 'YouTube' },
              ].map((item, i) => (
                <Link
                  key={i}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={item.label}
                  className="w-11 h-11 rounded-full bg-background border border-border flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary hover:bg-primary/5 transition-all duration-300"
                >
                  <item.icon className="w-4 h-4" />
                </Link>
              ))}
            </div>
          </div>

          {/* Links Columns */}
          <div>
            <h4 className="text-sm sm:text-base font-semibold text-foreground mb-4 sm:mb-6">Product</h4>
            <ul className="space-y-3 sm:space-y-4 text-sm sm:text-base text-muted-foreground">
              <li>
                <Link href="/#features" className="hover:text-primary transition-colors py-3 block">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/integrations" className="hover:text-primary transition-colors py-3 block">
                  Integrations
                </Link>
              </li>
              <li>
                <Link href="/changelog" className="hover:text-primary transition-colors py-3 block">
                  Changelog
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm sm:text-base font-semibold text-foreground mb-4 sm:mb-6">Resources</h4>
            <ul className="space-y-3 sm:space-y-4 text-sm sm:text-base text-muted-foreground">
              <li>
                <Link href="/docs" className="hover:text-primary transition-colors py-3 block">
                  Documentation
                </Link>
              </li>
              <li>
                <Link href="/docs/api/usage" className="hover:text-primary transition-colors py-3 block">
                  API Reference
                </Link>
              </li>
              <li>
                <Link href="/help" className="hover:text-primary transition-colors py-3 block">
                  Help Center
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm sm:text-base font-semibold text-foreground mb-4 sm:mb-6">Company</h4>
            <ul className="space-y-3 sm:space-y-4 text-sm sm:text-base text-muted-foreground">
              <li>
                <Link href="/help" className="hover:text-primary transition-colors py-3 block">
                  Support
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-border/40 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-sm text-muted-foreground">
            © {currentYear} VideoAI Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <span>Made with</span>
            <Heart className="w-4 h-4 text-red-500 fill-red-500" />
            <span>by VideoAI Team</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
