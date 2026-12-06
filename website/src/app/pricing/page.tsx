'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Minus, RotateCcw, CalendarX, ShieldCheck, Plus } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { getAppUrl } from '@/lib/config';

const PLANS = [
  {
    code: 'FREE',
    price: '$0',
    period: '',
    note: '',
    credits: '100 credits / month',
    features: ['Syntax check', 'DNS check', 'Disposable detection'],
    cta: 'Get Started',
    href: getAppUrl('/auth/signup'),
    featured: false,
  },
  {
    code: 'PRO',
    price: '$12',
    period: '/ month',
    note: '+ taxes depending on your country',
    credits: '10,000 credits / month',
    features: ['Everything in Free', 'SMTP check', 'Bulk validation', 'Email support', 'Priority support'],
    cta: 'Get Pro',
    href: getAppUrl('/auth/signup?plan=pro'),
    featured: true,
  },
];

const PROMISES = [
  { icon: RotateCcw, title: '30-day money-back guarantee', text: 'Not satisfied? You get refunded.' },
  { icon: CalendarX, title: 'Cancel anytime', text: 'Pro stays active until the end of the paid month.' },
  { icon: ShieldCheck, title: 'Secure payments', text: 'Processed by Dodo Payments, our reseller and Merchant of Record.' },
];

// [feature, free, pro, bold]; null = not included
const ROWS: [string, string | null, string, boolean?][] = [
  ['Credits per month', '100', '10,000', true],
  ['AI Content Generator (after 3 free tries, 25 credits per use)', 'Up to 4 / month', 'Up to 400 / month'],
  ['Syntax check', 'Included', 'Included'],
  ['DNS check', 'Included', 'Included'],
  ['Disposable detection', 'Included', 'Included'],
  ['SMTP check', null, 'Included'],
  ['Bulk validation', null, 'Included'],
  ['Email support', null, 'Included'],
  ['Priority support', null, 'Included'],
];

const FAQS = [
  ['What is a credit?', 'Credits are your monthly allowance for using Sugesto tools: 100 per month on Free, 10,000 per month on Pro.'],
  ['Can I use the AI tools on the free plan?', 'Yes. Most AI tools are free. AI Content Generator gives 3 free tries, then each generation uses 25 credits from your monthly allowance: up to 4 a month on Free (100 credits), up to 400 on Pro (10,000 credits).'],
  ['Can I cancel anytime?', 'Yes. When you cancel, Pro stays active until the end of the month you paid for.'],
  ['Is there a refund?', 'Yes. Pro comes with a 30-day money-back guarantee. See our Refund Policy for details.'],
  ['Are taxes included?', 'No. The Pro price is $12 per month, and taxes are added depending on your country.'],
  ['Who processes the payment?', 'Payments are processed by Dodo Payments, our reseller and Merchant of Record.'],
];

function NotIncluded() {
  return (
    <>
      <Minus className="mx-auto h-4 w-4 text-[#A3A8AF] sm:mx-0" aria-hidden="true" />
      <span className="sr-only">Not included</span>
    </>
  );
}

export default function PricingPage() {
  const [open, setOpen] = useState(0);

  return (
    <div className="min-h-screen bg-sg-bg">
      <Navbar />
      <main className="pt-16">
        {/* Header */}
        <section className="mx-auto max-w-[1040px] px-5 pb-10 pt-12 text-center sm:px-8 sm:pt-16">
          <p className="font-mono text-xs font-medium text-sg-muted">Pricing</p>
          <h1 className="mx-auto mt-3 max-w-[720px] text-[34px] font-semibold leading-[1.06] tracking-[-0.025em] text-sg-ink sm:text-5xl">
            Start for free.
            <br />
            Upgrade when you need more.
          </h1>
          <p className="mx-auto mt-4 max-w-[560px] text-base text-sg-muted sm:text-lg">
            Two plans. Free to start, $12 a month when you need more credits and the Pro checks.
          </p>
        </section>

        {/* Plans */}
        <section className="mx-auto grid max-w-[820px] grid-cols-1 gap-4 px-5 sm:px-8 md:grid-cols-2">
          {PLANS.map((p) => (
            <div
              key={p.code}
              className={`flex flex-col rounded-mod bg-white p-6 sm:p-7 ${
                p.featured ? 'border-2 border-sg-teal shadow-mod' : 'border border-sg-line'
              }`}
            >
              <h2 className="font-mono text-xs font-medium tracking-wide text-sg-muted">{p.code}</h2>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-5xl font-semibold tracking-[-0.03em] text-sg-ink">{p.price}</span>
                {p.period && <span className="text-sg-muted">{p.period}</span>}
              </div>
              <p className="mt-1 min-h-[20px] text-sm text-sg-muted">{p.note}</p>
              <p className="mt-4 font-semibold text-sg-ink">{p.credits}</p>
              <ul className="mt-4 flex flex-1 flex-col gap-2.5 text-sg-body">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <Check className="mt-0.5 h-5 w-5 flex-none text-sg-teal" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href={p.href}
                className={`mt-7 inline-flex min-h-[48px] items-center justify-center rounded-[10px] px-5 font-semibold transition-colors duration-150 ease-out-quad active:translate-y-px ${
                  p.featured
                    ? 'bg-sg-teal text-white hover:bg-sg-teal-dark'
                    : 'border border-[#C9CDC5] bg-white text-sg-ink hover:border-sg-ink'
                }`}
              >
                {p.cta}
              </a>
            </div>
          ))}
        </section>

        {/* Promises */}
        <section className="mx-auto mt-6 max-w-[820px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-mod border border-sg-line bg-sg-line md:grid-cols-3">
            {PROMISES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-3 bg-white px-5 py-5">
                <Icon className="h-[22px] w-[22px] flex-none text-sg-teal" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <p className="font-semibold text-sg-ink">{title}</p>
                  <p className="mt-0.5 text-sm text-sg-muted">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Compare */}
        <section className="mx-auto mt-16 max-w-[820px] px-5 sm:px-8">
          <h2 className="text-2xl font-semibold tracking-[-0.015em] text-sg-ink sm:text-[28px]">Compare plans</h2>
          <div className="mt-5 overflow-hidden rounded-mod border border-sg-line bg-white">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="border-b border-sg-line font-mono text-xs font-medium text-sg-muted">
                  <th scope="col" className="px-4 py-3 font-medium sm:px-5">FEATURE</th>
                  <th scope="col" className="w-[28%] px-2 py-3 text-center font-medium sm:px-5 sm:text-left">FREE</th>
                  <th scope="col" className="w-[28%] px-2 py-3 text-center font-medium sm:px-5 sm:text-left">PRO</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([f, free, pro, bold]) => (
                  <tr key={f} className="border-b border-sg-hair last:border-0">
                    <th scope="row" className={`px-4 py-3 text-sg-ink sm:px-5 ${bold ? 'font-semibold' : 'font-normal'}`}>{f}</th>
                    <td className={`px-2 py-3 text-center text-sg-ink sm:px-5 sm:text-left ${bold ? 'font-semibold' : ''}`}>
                      {free === null ? <NotIncluded /> : free}
                    </td>
                    <td className={`px-2 py-3 text-center text-sg-ink sm:px-5 sm:text-left ${bold ? 'font-semibold' : ''}`}>{pro}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-sg-muted">Prices in USD. Taxes are added at checkout depending on your country.</p>
        </section>

        {/* FAQ */}
        <section className="mx-auto mt-16 max-w-[820px] px-5 sm:px-8">
          <h2 className="text-2xl font-semibold tracking-[-0.015em] text-sg-ink sm:text-[28px]">Questions</h2>
          <div className="mt-5 space-y-2.5">
            {FAQS.map(([q, a], i) => {
              const isOpen = open === i;
              return (
                <div key={q} className="overflow-hidden rounded-xl border border-sg-line bg-white">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-150 ease-out-quad hover:bg-sg-soft"
                  >
                    <span className="font-semibold text-sg-ink">{q}</span>
                    <Plus
                      className={`h-5 w-5 flex-none text-sg-muted transition-transform duration-150 ease-out-quad ${isOpen ? 'rotate-45' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-sg-hair px-5 pb-5 pt-4 leading-relaxed text-sg-body">
                      {a}
                      {q === 'Is there a refund?' && (
                        <>
                          {' '}
                          <Link href="/refund" className="font-medium text-sg-teal hover:text-sg-teal-dark">Refund Policy</Link>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-5 text-sg-muted">
            Another question?{' '}
            <Link href="/contact" className="font-medium text-sg-teal hover:text-sg-teal-dark">Contact us</Link>
          </p>
        </section>

        {/* Closing band */}
        <section className="mx-auto mt-16 max-w-[1040px] px-5 pb-20 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-5 rounded-mod bg-sg-ink px-6 py-8 sm:flex-row sm:items-center sm:px-10">
            <div>
              <p className="text-2xl font-semibold tracking-[-0.015em] text-white">Try a free tool now.</p>
              <p className="mt-1 text-[#B9BEB5]">Most tools work without an account.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/tools"
                className="inline-flex min-h-[48px] items-center rounded-[10px] bg-sg-mint px-5 font-semibold text-sg-ink transition-colors duration-150 hover:bg-[#5EEAD4]"
              >
                Browse tools
              </Link>
              <a
                href={getAppUrl('/auth/signup')}
                className="inline-flex min-h-[48px] items-center rounded-[10px] border border-white/30 px-5 font-semibold text-white transition-colors duration-150 hover:border-white"
              >
                Start for free
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
