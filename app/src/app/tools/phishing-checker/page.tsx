'use client';

import PhishingChecker from '@/components/tools/PhishingChecker';
import { AppShell } from '@/components/layout/Sidebar';

export default function PhishingCheckerPage() {
  return (
    <AppShell>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8">
            <h1 className="mb-2 text-[28px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink sm:text-[36px]">Phishing Link Checker</h1>
            <p className="text-sg-muted">Analyze URLs for potential phishing attempts and security threats. Get a risk score and detailed analysis of suspicious link indicators.</p>
          </div>
          <PhishingChecker />
        </div>
      </main>
    </AppShell>
  );
}
