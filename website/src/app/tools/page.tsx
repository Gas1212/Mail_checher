import { Metadata } from 'next';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ToolsIndex from '@/components/tools/ToolsIndex';
import { TOOL_COUNT } from '@/lib/toolsCatalog';
import { OG_IMAGE } from '@/lib/toolSeo';

export const metadata: Metadata = {
  title: 'All Tools – Email, SEO, PDF, Image & AI',
  description:
    'All Sugesto tools in one place: email validation, email marketing, SEO, PDF, image, audio and language tools. Most tools are free and need no account.',
  alternates: { canonical: 'https://sugesto.xyz/tools' },
  openGraph: {
    images: OG_IMAGE,
    title: 'All Tools – Email, SEO, PDF, Image & AI - Sugesto',
    description: 'Email, SEO, PDF, image and audio tools. Most are free and need no account.',
    url: 'https://sugesto.xyz/tools',
    type: 'website',
  },
};

export default function ToolsPage() {
  return (
    <div className="min-h-screen bg-sg-bg">
      <Navbar />
      <main className="pb-20 pt-16">
        <div className="mx-auto max-w-[1200px] px-5 pb-8 pt-10 sm:px-8 sm:pt-14">
          <p className="font-mono text-xs font-medium text-sg-muted">Tools index</p>
          <h1 className="mt-3 text-[34px] font-semibold leading-[1.06] tracking-[-0.025em] text-sg-ink sm:text-5xl">
            All {TOOL_COUNT} tools
          </h1>
          <p className="mt-3 max-w-[640px] text-base text-sg-muted sm:text-lg">
            Email, SEO, PDF, image and audio tools. Most are free and need no account.
          </p>
        </div>
        <ToolsIndex />
      </main>
      <Footer />
    </div>
  );
}
