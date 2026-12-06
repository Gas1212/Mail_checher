'use client';

import TXTChecker from '@/components/tools/TXTChecker';
import { AppShell } from '@/components/layout/Sidebar';

export default function TXTCheckerPage() {
  return (
    <AppShell>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8">
            <h1 className="mb-2 text-[28px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink sm:text-[36px]">TXT Record Checker</h1>
            <p className="text-sg-muted">Check all TXT records for a domain and identify SPF, DMARC, DKIM records, and domain verification records. Get a comprehensive view of all TXT-based configurations.</p>
          </div>
          <TXTChecker />
        </div>
      </main>
    </AppShell>
  );
}
