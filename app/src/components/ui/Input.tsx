import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-sg-ink mb-2">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={cn(
            'w-full px-3.5 py-3 rounded-[10px] border-[1.5px] transition-[border-color,box-shadow] duration-150 ease-out-quad',
            'text-sg-ink placeholder:text-sg-muted bg-white',
            'text-base', // Force readable text size on mobile
            'focus:outline-none focus:border-sg-teal focus:ring-[3px] focus:ring-sg-teal/20',
            'disabled:opacity-45 disabled:cursor-not-allowed disabled:bg-sg-bg',
            error
              ? 'border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]/20'
              : 'border-sg-line hover:border-[#B9BEB5]',
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-sm text-[#B42318]">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-1.5 text-sm text-sg-muted">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
