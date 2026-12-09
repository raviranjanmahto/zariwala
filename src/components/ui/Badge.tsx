import React from 'react';

export type BadgeTone = 'neutral' | 'primary' | 'accent' | 'success' | 'warning' | 'danger';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-surface-alt text-foreground border-border',
  primary: 'bg-primary text-primary-foreground border-primary',
  accent: 'bg-surface-alt text-accent border-accent/40',
  success: 'bg-success/10 text-success border-success/30',
  warning: 'bg-warning/10 text-warning border-warning/30',
  danger: 'bg-danger/10 text-danger border-danger/30',
};

export function Badge({
  tone = 'neutral',
  className = '',
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium leading-none border rounded-theme-sm whitespace-nowrap ${
        TONE_CLASSES[tone]
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </span>
  );
}
