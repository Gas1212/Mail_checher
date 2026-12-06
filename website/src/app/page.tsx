import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SmartInput from '@/components/home/SmartInput';
import { TOOL_CATEGORIES, TOOL_COUNT, ALL_TOOLS, isFreeTool, AI_CREDITS_PER_USE } from '@/lib/toolsCatalog';
import { getAppUrl } from '@/lib/config';
import { OG_IMAGE } from '@/lib/toolSeo';

export const metadata: Metadata = {
  title: 'Sugesto - Email Validation, SEO, PDF & AI Tools',
  description:
    'Free online tools: email validator, spam checker, sitemap tools, PDF compress and merge, background remover and more. Most need no sign-up.',
  keywords: ['email validation', 'email checker', 'bulk email validator', 'SEO tools', 'PDF tools', 'compress PDF', 'background remover', 'AI tools'],
  openGraph: {
    images: OG_IMAGE,
    title: 'Sugesto - Email Validation, SEO, PDF & AI Tools',
    description: 'All-in-one tools for email marketing, SEO and everyday files. Most tools are free, no sign-up.',
    url: 'https://sugesto.xyz',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sugesto - Email Validation, SEO, PDF & AI Tools',
    description: 'All-in-one tools for email marketing, SEO and everyday files.',
  },
  alternates: {
    canonical: 'https://sugesto.xyz',
  },
};

const FREE_COUNT = ALL_TOOLS.filter(isFreeTool).length;

const POINTS = [
  { code: 'FREE', title: 'No sign-up', text: 'Open a tool and use it. Create an account only for more credits.' },
  { code: 'PRIVATE', title: 'Files stay with you', text: 'PDF tools run in your browser. Nothing is sent to our servers.' },
  { code: 'FAST', title: 'Results in seconds', text: 'No queue and no upload wait for the tools that run in your browser.' },
  { code: 'AI', title: 'AI where it helps', text: 'Subject line ideas, background removal, translation and speech.' },
];

const STEPS = ['Paste or drop', 'Pick the suggested tool', 'Download, copy or export'];

const FAQS: [string, string][] = [
  ['Are the tools really free?', `Yes, ${FREE_COUNT} of the ${TOOL_COUNT} tools are free and most work without an account. AI Content Generator gives 3 free tries, then uses ${AI_CREDITS_PER_USE} credits per generation, and Bulk Email Checker is on the Pro plan.`],
  ['What is a credit?', 'Credits are your monthly allowance for using Sugesto tools: 100 per month on Free, 10,000 per month on Pro.'],
  ['Are my files uploaded?', 'Not for the PDF tools, Background Remover and Object Remover: they run in your browser and your files stay on your device. Image Upscaler and Voice to Text send the file to our servers to process it.'],
  ['Can I cancel Pro anytime?', 'Yes. When you cancel, Pro stays active until the end of the month you paid for.'],
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
};

const H2 = 'text-2xl font-semibold tracking-[-0.015em] text-sg-ink sm:text-[28px]';

export default function Home() {
  return (
    <div className="min-h-screen bg-sg-bg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <Navbar />
      <main className="pt-16">
        {/* Hero */}
        <section className="mx-auto max-w-[1040px] px-5 pb-14 pt-12 sm:px-8 sm:pt-20">
          <p className="font-mono text-xs font-medium text-sg-muted">
            {TOOL_COUNT} tools · {FREE_COUNT} free, no sign-up
          </p>
          <h1 className="mt-4 text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] text-sg-ink sm:text-[64px]">
            Paste anything.
            <br />
            Get the right tool.
          </h1>
          <p className="mt-5 max-w-[640px] text-base text-sg-muted sm:text-lg">
            All-in-one tools for email marketing, SEO and everyday files. Drop an address, a link, a text, a PDF or an
            image, and Sugesto suggests what to do with it.
          </p>
          <div className="mt-8">
            <SmartInput />
          </div>
        </section>

        {/* Toolbox */}
        <section className="mx-auto max-w-[1040px] px-5 pb-16 sm:px-8">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className={H2}>The toolbox</h2>
            <Link href="/tools" className="inline-flex items-center gap-1 font-medium text-sg-teal hover:text-sg-teal-dark">
              Open the full index <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-mod border border-sg-line bg-sg-line sm:grid-cols-2 lg:grid-cols-3">
            {TOOL_CATEGORIES.map((c) => (
              <Link key={c.id} href={`/tools#${c.id}`} className="group flex flex-col bg-white p-5 transition-colors duration-150 hover:bg-sg-soft">
                <span className="flex items-center gap-2 font-mono text-xs font-medium text-sg-muted">
                  <span className="h-2 w-2 rounded-full" style={{ background: c.led }} aria-hidden="true" />
                  {c.code} · {c.tools.length} TOOLS
                </span>
                <span className="mt-2 flex items-center gap-1.5 text-lg font-semibold text-sg-ink">
                  {c.name}
                  <ArrowRight className="h-4 w-4 text-sg-muted transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
                <span className="mt-1.5 text-sm leading-relaxed text-sg-muted">{c.tools.map((t) => t.name).join(' · ')}</span>
              </Link>
            ))}
            <div className="flex flex-col justify-center gap-2 bg-sg-soft p-5 lg:col-span-2 font-mono text-xs font-medium text-sg-muted">
              <span>LEGEND</span>
              <span className="flex items-center gap-2">
                <span className="rounded bg-sg-ai-soft px-1.5 py-0.5 text-sg-ai-text">AI</span>
                powered by AI
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-sg-browser" aria-hidden="true" />
                Runs in your browser · files never uploaded
              </span>
              <span className="flex items-center gap-2">
                <span className="rounded bg-sg-chip px-1.5 py-0.5 text-sg-ink">Free</span>
                no account needed
              </span>
            </div>
          </div>
        </section>

        {/* Points */}
        <section className="mx-auto max-w-[1040px] px-5 pb-16 sm:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {POINTS.map((p) => (
              <div key={p.code} className="border-t-2 border-sg-ink pt-4">
                <p className="font-mono text-xs font-medium text-sg-muted">{p.code}</p>
                <h3 className="mt-2 text-lg font-semibold text-sg-ink">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-sg-muted">{p.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-[1040px] px-5 pb-16 sm:px-8">
          <h2 className={H2}>How it works</h2>
          <ol className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-3 rounded-mod border border-sg-line bg-white px-5 py-4">
                <span className="font-mono text-sm font-medium text-sg-teal">{i + 1} ·</span>
                <span className="font-semibold text-sg-ink">{s}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Pricing */}
        <section className="mx-auto max-w-[1040px] px-5 pb-16 sm:px-8">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className={H2}>Pricing</h2>
            <Link href="/pricing" className="inline-flex items-center gap-1 font-medium text-sg-teal hover:text-sg-teal-dark">
              See full pricing and FAQ <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              { code: 'FREE', price: '$0', period: '', credits: '100 credits / month', text: 'Syntax, DNS, disposable detection', cta: 'Get Started', href: getAppUrl('/auth/signup'), featured: false },
              { code: 'PRO', price: '$12', period: '/ month + tax', credits: '10,000 credits / month', text: 'Everything in Free + SMTP check, bulk validation, email support, priority support', cta: 'Get Pro', href: getAppUrl('/auth/signup?plan=pro'), featured: true },
            ].map((p) => (
              <div key={p.code} className={`flex flex-col rounded-mod bg-white p-6 ${p.featured ? 'border-2 border-sg-teal' : 'border border-sg-line'}`}>
                <p className="font-mono text-xs font-medium text-sg-muted">{p.code}</p>
                <p className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-4xl font-semibold tracking-[-0.03em] text-sg-ink">{p.price}</span>
                  {p.period && <span className="text-sm text-sg-muted">{p.period}</span>}
                </p>
                <p className="mt-3 font-semibold text-sg-ink">{p.credits}</p>
                <p className="mt-1.5 flex flex-1 gap-2 text-sm text-sg-body">
                  <Check className="mt-0.5 h-4 w-4 flex-none text-sg-teal" aria-hidden="true" />
                  {p.text}
                </p>
                <a
                  href={p.href}
                  className={`mt-5 inline-flex min-h-[44px] items-center justify-center rounded-[10px] px-5 font-semibold transition-colors duration-150 ${
                    p.featured ? 'bg-sg-teal text-white hover:bg-sg-teal-dark' : 'border border-[#C9CDC5] text-sg-ink hover:border-sg-ink'
                  }`}
                >
                  {p.cta}
                </a>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-sg-muted">
            30-day money-back guarantee. Cancel anytime: Pro stays active until the end of the paid month. Payments
            processed by Dodo Payments, our reseller and Merchant of Record.
          </p>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-[1040px] px-5 pb-16 sm:px-8">
          <h2 className={H2}>Questions</h2>
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {FAQS.map(([q, a]) => (
              <div key={q} className="rounded-mod border border-sg-line bg-white p-5">
                <h3 className="font-semibold text-sg-ink">{q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-sg-body">{a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Closing band */}
        <section className="mx-auto max-w-[1040px] px-5 pb-20 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-5 rounded-mod bg-sg-ink px-6 py-8 sm:flex-row sm:items-center sm:px-10">
            <div>
              <p className="text-2xl font-semibold tracking-[-0.015em] text-white">Got something to check? Paste it.</p>
              <p className="mt-1 text-[#B9BEB5]">Most tools work without an account.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/tools" className="inline-flex min-h-[48px] items-center rounded-[10px] bg-sg-mint px-5 font-semibold text-sg-ink transition-colors duration-150 hover:bg-[#5EEAD4]">
                Browse tools
              </Link>
              <a href={getAppUrl('/auth/signup')} className="inline-flex min-h-[48px] items-center rounded-[10px] border border-white/30 px-5 font-semibold text-white transition-colors duration-150 hover:border-white">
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
