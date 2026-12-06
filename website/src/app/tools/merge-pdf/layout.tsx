import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Merge PDF – Combine PDF Files Free Online | Sugesto',
  description:
    'Combine several PDF files into one, in the order you choose. Free, no registration, no watermark. Files are processed in your browser and never uploaded.',
  keywords: ['merge pdf', 'combine pdf', 'join pdf', 'pdf merger', 'merge pdf free'],
  alternates: { canonical: 'https://sugesto.xyz/tools/merge-pdf' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
