import React from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle, CheckCircle2, Info, XCircle, X } from '@/components/ui/icons';

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  onClose?: () => void;
}

const icons = {
  info: Info,
  success: CheckCircle2,
  warning: AlertCircle,
  error: XCircle,
};

const variants = {
  info: 'bg-info/10 border-info/20 text-info',
  success: 'bg-success/10 border-success/20 text-success',
  warning: 'bg-warning/10 border-warning/20 text-warning',
  error: 'bg-destructive/10 border-destructive/20 text-destructive',
};

const iconStyles = {
  info: 'text-info',
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-destructive',
};

export function Alert({
  className,
  variant = 'info',
  title,
  children,
  onClose,
  ...props
}: AlertProps) {
  const Icon = icons[variant];

  return (
    <div
      className={cn(
        'relative flex gap-4 p-lg rounded-xl border transition-all animate-fade-in',
        variants[variant],
        className
      )}
      role="alert"
      {...props}
    >
      <div className={cn('flex-shrink-0 w-10 h-10 rounded-xl bg-background/20 dark:bg-foreground/10 flex items-center justify-center', iconStyles[variant])}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1 min-w-0 py-0.5">
        {title && <p className="font-bold tracking-tight mb-1 font-display">{title}</p>}
        <div className="text-sm font-medium leading-relaxed opacity-90">{children}</div>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 p-2 rounded-xl hover:bg-foreground/5 dark:hover:bg-foreground/10 transition-colors active:scale-90"
          aria-label="Close alert"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
