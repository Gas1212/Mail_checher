'use client';

import { X, Zap, Check, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { getAppUrl } from '@/lib/config';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  toolName: string;
  /** 'trial': the 3 free tries are used up. 'pro': the tool is only in the Pro plan. */
  variant?: 'trial' | 'pro';
}

const CONTENT = {
  trial: {
    title: 'Free Trial Limit Reached',
    text: (tool: string) => (
      <>You&apos;ve used all 3 free tries for <strong>{tool}</strong>. Create a free account to continue using our tools.</>
    ),
    benefits: ['100 credits per month', 'Access to all tools', 'Save your validation history'],
    cta: 'Create Free Account',
    href: '/auth/signup',
    note: 'No credit card required • Free forever plan available',
  },
  pro: {
    title: 'Included in the Pro plan',
    text: (tool: string) => (
      <><strong>{tool}</strong> is part of the Pro plan: $12 per month, plus taxes depending on your country.</>
    ),
    benefits: ['10,000 credits per month', 'Bulk validation and SMTP check', 'Email and priority support'],
    cta: 'Get Pro',
    href: '/auth/signup?plan=pro',
    note: '30-day money-back guarantee • Cancel anytime',
  },
};

export default function UpgradeModal({ isOpen, onClose, toolName, variant = 'trial' }: UpgradeModalProps) {
  if (!isOpen) return null;
  const c = CONTENT[variant];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fadeIn"
    >
      <div className="relative w-full max-w-md rounded-mod border border-sg-line bg-white shadow-menu animate-slideUp">
        <button
          onClick={onClose}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-lg text-sg-muted transition-colors hover:bg-sg-chip hover:text-sg-ink"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="p-7 sm:p-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-sg-line bg-sg-teal-soft">
            <Zap className="h-6 w-6 text-sg-teal" aria-hidden="true" />
          </div>

          <h2 id="upgrade-title" className="mb-2 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">
            {c.title}
          </h2>
          <p className="mb-6 text-sg-muted">{c.text(toolName)}</p>

          <ul className="mb-7 space-y-2.5">
            {c.benefits.map((b) => (
              <li key={b} className="flex items-center gap-2.5 text-sg-body">
                <Check className="h-5 w-5 flex-none text-sg-teal" aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>

          <div className="space-y-2.5">
            <Link
              href={getAppUrl(c.href)}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[10px] bg-sg-teal px-6 font-semibold text-white transition-colors duration-150 hover:bg-sg-teal-dark"
            >
              {c.cta}
              <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
            </Link>
            <Link
              href={getAppUrl('/auth/signin')}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[10px] border border-[#C9CDC5] px-6 font-semibold text-sg-ink transition-colors duration-150 hover:border-sg-ink"
            >
              Already have an account? Sign In
            </Link>
          </div>

          <p className="mt-5 text-center font-mono text-xs font-medium text-sg-muted">{c.note}</p>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-fadeIn { animation: fadeIn 0.2s ease-out; }
        .animate-slideUp { animation: slideUp 0.3s ease-out; }
        @media (prefers-reduced-motion: reduce) {
          .animate-fadeIn, .animate-slideUp { animation: none; }
        }
      `}</style>
    </div>
  );
}
