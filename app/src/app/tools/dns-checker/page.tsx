'use client';

import DNSChecker from '@/components/tools/DNSChecker';
import { AppShell } from '@/components/layout/Sidebar';

export default function DNSCheckerPage() {
  return (
    <AppShell>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8">
            <h1 className="mb-2 text-[28px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink sm:text-[36px]">DNS Record Lookup</h1>
            <p className="text-sg-muted">Perform comprehensive DNS record lookups including A, MX, NS, and TXT records. View all DNS information for any domain.</p>
          </div>
          <DNSChecker />
        </div>
      </main>
    </AppShell>
  );
}
