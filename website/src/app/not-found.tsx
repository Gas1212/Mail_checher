import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'Page not found | Sugesto',
  robots: { index: false },
};

const POPULAR = [
  { href: '/tools/email-checker', label: 'Email Validator' },
  { href: '/tools/spam-checker', label: 'Spam Checker' },
  { href: '/tools/qr-generator', label: 'QR Code Generator' },
  { href: '/tools/background-remover', label: 'Background Remover' },
];

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-sg-bg pt-16">
        <div className="mx-auto max-w-[680px] px-5 py-20 sm:px-8 sm:py-28">
          <p className="font-mono text-sm font-medium text-sg-teal">404</p>
          <h1 className="mt-3 text-[34px] font-semibold leading-[1.08] tracking-[-0.025em] text-sg-ink sm:text-[48px]">
            This page doesn&apos;t exist.
          </h1>
          <p className="mt-4 text-lg text-sg-muted">
            The link may be broken, or the page has moved. The tool you need is probably one click away.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/tools"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] bg-sg-teal px-6 font-semibold text-white transition-colors duration-150 hover:bg-sg-teal-dark"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
              Browse all tools
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-[48px] items-center justify-center rounded-[10px] border border-[#C9CDC5] px-6 font-semibold text-sg-ink transition-colors duration-150 hover:border-sg-ink"
            >
              Back to home
            </Link>
          </div>

          <div className="mt-12 rounded-mod border border-sg-line bg-white p-5 sm:p-6">
            <h2 className="font-mono text-xs font-medium uppercase tracking-wide text-sg-muted">Popular tools</h2>
            <ul className="mt-3 divide-y divide-sg-hair">
              {POPULAR.map((t) => (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    className="group flex min-h-[48px] items-center justify-between font-medium text-sg-ink hover:text-sg-teal"
                  >
                    {t.label}
                    <ArrowRight className="h-4 w-4 text-sg-muted group-hover:text-sg-teal" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
