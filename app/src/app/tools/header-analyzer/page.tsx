'use client';

import HeaderAnalyzer from '@/components/tools/HeaderAnalyzer';
import { AppShell } from '@/components/layout/Sidebar';

export default function HeaderAnalyzerPage() {
  return (
    <AppShell>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8">
            <h1 className="mb-2 text-[28px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink sm:text-[36px]">Email Header Analyzer</h1>
            <p className="text-sg-muted">Analyze email headers for security threats and authentication results. Check SPF, DKIM, DMARC status and detect potential email spoofing.</p>
          </div>
          <HeaderAnalyzer />
        </div>
      </main>
    </AppShell>
  );
}
