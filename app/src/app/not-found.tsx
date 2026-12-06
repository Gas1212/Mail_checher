import type { Metadata } from 'next';
import Link from 'next/link';
import Logo from '@/components/ui/Logo';

export const metadata: Metadata = {
  title: 'Page not found | Sugesto',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-sg-bg px-5 py-16">
      <Link href="/dashboard" aria-label="Sugesto dashboard" className="mb-10 rounded-lg">
        <Logo size="lg" showText />
      </Link>
      <div className="w-full max-w-md rounded-mod border border-sg-line bg-white p-6 text-center shadow-mod sm:p-8">
        <p className="font-mono text-sm font-medium text-sg-teal">404</p>
        <h1 className="mt-2 text-[28px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink">
          This page doesn&apos;t exist.
        </h1>
        <p className="mt-3 text-sg-muted">The link may be broken, or the page has moved.</p>
        <div className="mt-7 flex flex-col gap-2.5">
          <Link
            href="/dashboard"
            className="inline-flex min-h-[48px] items-center justify-center rounded-[10px] bg-sg-teal px-6 font-semibold text-white transition-colors duration-150 hover:bg-sg-teal-dark"
          >
            Go to dashboard
          </Link>
          <Link
            href="/tools"
            className="inline-flex min-h-[48px] items-center justify-center rounded-[10px] border border-[#C9CDC5] px-6 font-semibold text-sg-ink transition-colors duration-150 hover:border-sg-ink"
          >
            See all tools
          </Link>
        </div>
      </div>
    </main>
  );
}
