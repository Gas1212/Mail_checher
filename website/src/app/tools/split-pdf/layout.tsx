import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Split PDF – Extract Pages from a PDF Free | Sugesto',
  description:
    'Extract pages from a PDF or save every page as a separate file. Free, no registration, no watermark. Your PDF stays in your browser.',
  keywords: ['split pdf', 'extract pdf pages', 'separate pdf pages', 'pdf splitter'],
  alternates: { canonical: 'https://sugesto.xyz/tools/split-pdf' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
