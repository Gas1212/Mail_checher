import { ButtonHTMLAttributes, forwardRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'mint';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  asChild?: boolean;
  children: ReactNode;
}

// Direction E buttons: teal primary, ink secondary, white outline. 160 ms transitions,
// 1 px press, 45 % opacity when disabled. Focus ring comes from :focus-visible in globals.css.
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, asChild, children, disabled, ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold border border-transparent ' +
      'transition-colors duration-150 ease-out-quad active:translate-y-px ' +
      'disabled:opacity-45 disabled:cursor-not-allowed disabled:active:translate-y-0';

    const variants = {
      primary: 'bg-sg-teal text-white hover:bg-sg-teal-dark',
      secondary: 'bg-sg-ink text-white hover:bg-black',
      outline: 'bg-white text-sg-ink border-[#C9CDC5] hover:border-sg-ink',
      ghost: 'text-sg-ink hover:bg-sg-chip',
      danger: 'bg-[#B42318] text-white hover:bg-[#912018]',
      mint: 'bg-sg-mint text-[#062A27] hover:bg-[#5EEAD4] active:bg-[#14B8A6]',
    };

    const sizes = {
      sm: 'px-3 text-sm min-h-[36px]',
      md: 'px-[18px] text-[15px] min-h-[44px]',
      lg: 'px-[22px] text-base min-h-[48px]',
    };

    const classes = cn(baseStyles, variants[variant], sizes[size], className);

    // If asChild, clone the child element and add our classes
    if (asChild && children) {
      const child = children as any;
      if (child.type) {
        const childProps = {
          ...child.props,
          className: cn(classes, child.props?.className),
        };
        return <child.type {...childProps} />;
      }
    }

    return (
      <button
        ref={ref}
        className={classes}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg className="animate-spin -ml-1 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
