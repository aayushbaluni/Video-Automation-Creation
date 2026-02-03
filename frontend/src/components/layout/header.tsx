'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Video, Menu, X, ChevronRight, Github } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { cn, throttle } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';
import { ModeToggle } from '@/components/mode-toggle';

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const scrollThresholdRef = useRef(20);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    // Check initial scroll position on mount
    const initialScrollY = window.scrollY;
    setIsScrolled(initialScrollY > scrollThresholdRef.current);

    // Use requestAnimationFrame for smooth, consistent updates
    // This ensures we always get the latest scroll position
    const handleScroll = () => {
      // Cancel any pending animation frame
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
      
      // Schedule update with latest scroll position on next frame
      rafIdRef.current = requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const newIsScrolled = currentScrollY > scrollThresholdRef.current;
        
        // Only update if state actually changed (prevents unnecessary re-renders)
        setIsScrolled(prev => {
          if (prev !== newIsScrolled) {
            return newIsScrolled;
          }
          return prev;
        });
        
        rafIdRef.current = null;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []); // Empty dependency array - handler doesn't need to recreate

  const navLinks = [
    { href: '/#features', label: 'Features' },
    { href: '/#how-it-works', label: 'How it Works' },
    { href: '/integrations', label: 'Integrations' },
    { href: '/docs', label: 'Documentation' },
  ];

  return (
    <header
      className={cn(
        'fixed left-0 right-0 z-50 transition-[top] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
        isScrolled
          ? 'top-4'
          : 'top-0'
      )}
    >
      <div 
        className={cn(
          "mx-auto transition-[max-width,padding,border-radius,background-color,backdrop-filter,box-shadow] duration-300",
          isScrolled 
            ? "max-w-5xl rounded-full border border-border/40 bg-background/80 backdrop-blur-xl shadow-lg shadow-primary/5 px-6 py-3" 
            : "max-w-7xl px-4 sm:px-6 lg:px-8 py-5"
        )}
      >
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className={cn(
              "rounded-xl flex items-center justify-center border border-primary/20 group-hover:bg-primary/20 transition-[width,height,background-color] duration-300",
              isScrolled ? "w-8 h-8 bg-primary/10" : "w-10 h-10 bg-primary/10"
            )}>
              <Video className={cn("text-primary transition-[width,height] duration-300", isScrolled ? "w-4 h-4" : "w-5 h-5")} />
            </div>
            <span className={cn(
              "font-bold tracking-tight text-foreground font-display transition-[font-size] duration-300",
              isScrolled ? "text-lg" : "text-xl"
            )}>
              VideoAI
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'text-sm font-medium transition-colors hover:text-primary px-4 py-2 rounded-full hover:bg-muted/50',
                  pathname === link.href
                    ? 'text-foreground font-semibold'
                    : 'text-muted-foreground'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-2">
            <ModeToggle />
            <Link href="https://github.com" target="_blank" rel="noreferrer noopener">
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground rounded-full h-11 w-11 sm:h-10 sm:w-10" aria-label="GitHub repository">
                    <Github className="w-4 h-4" />
                </Button>
            </Link>
            
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button size="sm" className="rounded-full h-11 sm:h-9 px-4">
                  Dashboard
                </Button>
              </Link>
            ) : (
              <>
                {!isScrolled && (
                  <Link href="/login">
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground rounded-full h-11 sm:h-9">
                      Log in
                    </Button>
                  </Link>
                )}
                <Link href="/register">
                  <Button size="sm" className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20 h-11 sm:h-9 px-4">
                    Get Started {isScrolled ? null : <ChevronRight className="w-3.5 h-3.5 ml-1" />}
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-3">
            <ModeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-full h-11 w-11 sm:h-10 sm:w-10"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-[calc(100%+1rem)] left-4 right-4 bg-background/95 backdrop-blur-xl border border-border/40 rounded-3xl p-6 animate-in slide-in-from-top-5 shadow-2xl">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-base font-medium text-foreground hover:text-primary transition-colors py-3.5 px-4 rounded-xl hover:bg-muted/50"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="h-px bg-border/50 my-4" />
            <div className="grid grid-cols-2 gap-4">
              <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full rounded-xl h-11">
                  Log in
                </Button>
              </Link>
              <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full rounded-xl h-11">Get Started</Button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
