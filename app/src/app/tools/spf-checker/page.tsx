'use client';

import SPFChecker from '@/components/tools/SPFChecker';
import { AppShell } from '@/components/layout/Sidebar';

export default function SPFCheckerPage() {
  return (
    <AppShell>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8">
            <h1 className="mb-2 text-[28px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink sm:text-[36px]">SPF Record Checker</h1>
            <p className="text-sg-muted">Validate Sender Policy Framework (SPF) records for email authentication. Check if a domain has proper SPF configuration to prevent email spoofing.</p>
          </div>
          <SPFChecker />
        </div>
      </main>
    </AppShell>
  );
}
