import type { ReactNode } from 'react';

interface ToolHeaderProps {
  icon?: ReactNode;
  title: string;
  subtitle?: ReactNode;
  /** Shown under the subtitle, e.g. a credits or free-tries note. */
  children?: ReactNode;
}

/** Top of a tool page in the app (direction E): icon tile, title, subtitle. */
export default function ToolHeader({ icon, title, subtitle, children }: ToolHeaderProps) {
  return (
    <div className="mb-8 flex items-start gap-4 text-left sm:gap-[18px]">
      {icon && (
        <div className="flex h-11 w-11 flex-none items-center justify-center rounded-xl border border-sg-line bg-white sm:h-14 sm:w-14 sm:rounded-[14px] [&_svg]:!h-6 [&_svg]:!w-6 [&_svg]:!text-sg-teal sm:[&_svg]:!h-7 sm:[&_svg]:!w-7">
          {icon}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-[28px] font-semibold leading-[1.08] tracking-[-0.025em] text-sg-ink sm:text-[40px] sm:leading-[1.05]">
          {title}
        </h1>
        {subtitle && <p className="mt-2 max-w-[680px] text-base text-sg-muted sm:text-lg">{subtitle}</p>}
        {children && <div className="mt-3">{children}</div>}
      </div>
    </div>
  );
}
