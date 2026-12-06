'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { AppShell, GROUPS } from '@/components/layout/Sidebar';

const TOTAL = GROUPS.reduce((n, g) => n + g.items.length, 0);

export default function ToolsPage() {
  return (
    <AppShell>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <h1 className="mb-2 text-[28px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink sm:text-[36px]">
              All tools
            </h1>
            <p className="text-sg-muted">{TOTAL} email, security, SEO and marketing tools in your account.</p>
          </div>

          <div className="space-y-10">
            {GROUPS.map((g) => (
              <section key={g.title} aria-labelledby={`group-${g.title}`}>
                <h2
                  id={`group-${g.title}`}
                  className="mb-3 font-mono text-xs font-medium uppercase tracking-wide text-sg-muted"
                >
                  {g.title}
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {g.items.map((t) => {
                    const Icon = t.icon;
                    return (
                      <Link
                        key={t.href}
                        href={t.href}
                        className="group flex items-start gap-4 rounded-mod border border-sg-line bg-white p-5 transition-colors duration-150 hover:border-sg-teal"
                      >
                        <span className="flex h-10 w-10 flex-none items-center justify-center rounded-[10px] border border-sg-line bg-sg-soft">
                          <Icon className="h-5 w-5 text-sg-teal" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5 font-semibold text-sg-ink">
                            {t.label}
                            <ArrowRight
                              className="h-4 w-4 text-sg-muted opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                              aria-hidden="true"
                            />
                          </span>
                          {t.description && <span className="mt-1 block text-sm text-sg-muted">{t.description}</span>}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>
    </AppShell>
  );
}
