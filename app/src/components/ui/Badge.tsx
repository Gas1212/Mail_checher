import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  // ai / browser / free are the three product badges of the site.
  // success / error / warning / info / default are kept for results and statuses.
  variant?: 'ai' | 'browser' | 'free' | 'success' | 'error' | 'warning' | 'info' | 'default';
}

const LED: Partial<Record<NonNullable<BadgeProps['variant']>, string>> = {
  ai: 'bg-sg-ai',
  browser: 'bg-sg-browser',
};

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    const variants = {
      ai: 'bg-sg-ai-soft text-sg-ai-text',
      browser: 'bg-sg-browser-soft text-sg-browser-text',
      free: 'bg-sg-chip text-sg-ink',
      success: 'bg-sg-browser-soft text-sg-browser-text',
      error: 'bg-[#FDECEC] text-[#B42318]',
      warning: 'bg-[#FEF3C7] text-[#92400E]',
      info: 'bg-sg-teal-soft text-sg-teal-dark',
      default: 'bg-sg-chip text-sg-ink',
    };
    const led = LED[variant];

    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 font-mono text-xs font-medium',
          variants[variant],
          className
        )}
        {...props}
      >
        {led && <span className={cn('h-[7px] w-[7px] flex-none rounded-full', led)} aria-hidden="true" />}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

export default Badge;
