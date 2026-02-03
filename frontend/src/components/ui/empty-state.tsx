import React from 'react';
import type { LucideIcon, IconProps } from '@/components/ui/icons';
import { Button } from './button';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: LucideIcon | React.ComponentType<IconProps>;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick?: () => void;
    href?: string;
  };
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center p-xl rounded-xl border-2 border-dashed border-border bg-muted/30 animate-fade-in',
        className
      )}
    >
      <div className="w-20 h-20 bg-background rounded-xl border-2 border-border flex items-center justify-center mb-lg shadow-sm">
        <Icon className="w-8 h-8 text-muted-foreground/40" />
      </div>
      <h3 className="text-xl font-bold text-foreground font-display mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-sm mx-auto mb-xl">{description}</p>
      {action && (
        action.href ? (
          <Button asChild className="rounded-full px-xl">
            <a href={action.href}>{action.label}</a>
          </Button>
        ) : (
          <Button onClick={action.onClick} className="rounded-full px-xl">
            {action.label}
          </Button>
        )
      )}
    </div>
  );
}
