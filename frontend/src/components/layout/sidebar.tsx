'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  Video,
  LayoutDashboard,
  PlayCircle,
  Key,
  BarChart3,
  User,
  Settings,
  BookOpen,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Check
} from '@/components/ui/icons';
import { useAuth } from '@/contexts/auth-context';
import { ModeToggle } from '@/components/mode-toggle';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Generate Video', href: '/dashboard/generate', icon: PlayCircle },
  { name: 'API Keys', href: '/dashboard/keys', icon: Key },
  { name: 'Usage', href: '/dashboard/usage', icon: BarChart3 },
  { name: 'MCP Guide', href: '/dashboard/mcp-guide', icon: BookOpen },
  { name: 'MCP Playground', href: '/dashboard/mcp-playground', icon: PlayCircle },
];

// Removed bottomNav - Profile and Settings are now integrated into the Account section

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const NavLink = ({
    item,
    onClick,
  }: {
    item: { name: string; href: string; icon: React.ElementType };
    onClick?: () => void;
  }) => {
    const isActive = pathname === item.href;
    const Icon = item.icon;

    return (
      <Link
        href={item.href}
        onClick={onClick}
        className={cn(
          'group flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all duration-200',
          isActive
            ? 'bg-primary text-primary-foreground shadow-xl shadow-primary/20'
            : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
        )}
      >
        <div className="flex items-center gap-4">
          <Icon className={cn('w-5 h-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110', isActive ? 'text-primary-foreground' : 'text-muted-foreground/60 group-hover:text-primary')} />
          {item.name}
        </div>
        {isActive && <ChevronRight className="w-4 h-4 text-primary-foreground/70" />}
      </Link>
    );
  };

  const SidebarContent = ({ onLinkClick }: { onLinkClick?: () => void }) => (
    <div className="flex flex-col min-h-full relative z-10">
      {/* Logo */}
      <div className="flex items-center justify-between px-2 mb-10 flex-shrink-0">
        <Link 
          href="/" 
          className="flex items-center gap-3 group"
          onClick={onLinkClick}
        >
          <div className="w-11 h-11 bg-primary rounded-2xl flex items-center justify-center shadow-xl shadow-primary/30 transition-all group-hover:scale-105 group-hover:rotate-3 group-active:scale-95">
            <Video className="w-7 h-7 text-primary-foreground" />
          </div>
          <span className="text-2xl font-black tracking-tighter text-foreground font-display">VideoAI</span>
        </Link>
        <div className="lg:hidden">
            <ModeToggle />
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="space-y-2 flex-shrink-0">
        <p className="px-4 mb-3 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Infrastructure</p>
        {navigation.map((item) => (
          <NavLink key={item.name} item={item} onClick={onLinkClick} />
        ))}
      </nav>

      {/* Spacer to push account section to bottom */}
      <div className="flex-grow min-h-[2rem]" />

      {/* Account Section */}
      <div className="mt-6 pt-6 border-t border-border/30 flex-shrink-0">
        <div className="flex items-center justify-between px-4 mb-4">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Account</p>
          <div className="hidden lg:block scale-90 origin-right">
            <ModeToggle />
          </div>
        </div>

        {/* macOS-style User Account Card */}
        <div className="relative overflow-hidden rounded-2xl border border-border/30 bg-card/50 backdrop-blur-sm transition-all duration-200 hover:border-border/50 hover:bg-card/70">
          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.02] via-transparent to-transparent pointer-events-none" />
          
          <div className="relative p-4 space-y-4">
            {/* User Info */}
            <div className="flex items-center gap-3">
              <div className="relative flex-shrink-0">
                <div className="w-10 h-10 bg-gradient-to-br from-primary/90 to-primary rounded-xl flex items-center justify-center shadow-sm ring-1 ring-background/50">
                  <span className="text-sm font-semibold text-primary-foreground">
                    {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || '?'}
                  </span>
                </div>
                {user?.email_verified && (
                  <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-success rounded-full border-2 border-card flex items-center justify-center">
                    <Check className="w-2 h-2 text-card stroke-[3px]" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate leading-tight">
                  {user?.name || 'User'}
                </p>
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {user?.email}
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 pt-2 border-t border-border/20">
              <Link
                href="/dashboard/profile"
                onClick={onLinkClick}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 px-3 py-3 rounded-xl text-xs font-medium transition-all duration-200',
                  pathname === '/dashboard/profile'
                    ? 'bg-primary/10 text-primary border border-primary/20'
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent'
                )}
              >
                <User className="w-3.5 h-3.5" />
                Profile
              </Link>
              <Link
                href="/dashboard/settings"
                onClick={onLinkClick}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 px-3 py-3 rounded-xl text-xs font-medium transition-all duration-200',
                  pathname === '/dashboard/settings'
                    ? 'bg-primary/10 text-primary border border-primary/20'
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent'
                )}
              >
                <Settings className="w-3.5 h-3.5" />
                Settings
              </Link>
              <button
                onClick={() => {
                  logout();
                  onLinkClick?.();
                }}
                className="h-11 w-11 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200 border border-transparent hover:border-destructive/20 flex items-center justify-center flex-shrink-0"
                aria-label="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-40 h-11 w-11 bg-background rounded-xl shadow-lg border border-border transition-transform active:scale-90 flex items-center justify-center"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5 text-foreground" />
      </button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-background/80 backdrop-blur-sm z-40 animate-in fade-in"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          'lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-background border-r border-border flex flex-col transform transition-transform duration-200 ease-in-out',
          isMobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        )}
      >
        <div className="p-6 overflow-y-auto flex-1">
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="absolute top-6 right-6 h-11 w-11 rounded-xl hover:bg-muted transition-colors flex items-center justify-center z-10"
            aria-label="Close menu"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
          <SidebarContent onLinkClick={() => setIsMobileMenuOpen(false)} />
        </div>
      </aside>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed top-4 bottom-4 left-4 z-30 w-72 rounded-[2.5rem] border border-border/40 bg-background/60 backdrop-blur-xl shadow-2xl flex-col overflow-hidden group">
        <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
        <div className="overflow-y-auto overflow-x-hidden p-8 flex-1">
          <SidebarContent />
        </div>
      </aside>
    </>
  );
}
