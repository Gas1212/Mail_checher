'use client';

import DMARCChecker from '@/components/tools/DMARCChecker';
import { AppShell } from '@/components/layout/Sidebar';

export default function DMARCCheckerPage() {
  return (
    <AppShell>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8">
            <h1 className="mb-2 text-[28px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink sm:text-[36px]">DMARC Record Checker</h1>
            <p className="text-sg-muted">Check DMARC (Domain-based Message Authentication, Reporting & Conformance) policies. Verify email authentication and reporting configuration for your domain.</p>
          </div>
          <DMARCChecker />
        </div>
      </main>
    </AppShell>
  );
}
