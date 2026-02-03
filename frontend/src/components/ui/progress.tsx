'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  size?: 'sm' | 'md' | 'lg';
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value = 0, size = 'md', ...props }, ref) => {
    const sizes = {
      sm: 'h-1.5',
      md: 'h-2.5',
      lg: 'h-4',
    };

    return (
      <div
        ref={ref}
        className={cn(
          'relative w-full overflow-hidden rounded-full bg-muted shadow-inner',
          sizes[size],
          className
        )}
        {...props}
      >
        <div
          className="h-full w-full flex-1 bg-primary transition-all duration-slow ease-in-out"
          style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
        />
        {size === 'lg' && value > 15 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[10px] font-bold text-primary-foreground drop-shadow-sm">
              {Math.round(value)}%
            </span>
          </div>
        )}
      </div>
    );
  }
);
Progress.displayName = 'Progress';

export { Progress };
