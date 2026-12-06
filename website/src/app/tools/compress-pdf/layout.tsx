import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Compress PDF – Reduce PDF File Size Free | Sugesto',
  description:
    'Make PDF files smaller to send them by email or upload them. Three compression levels, free, no registration. Your PDF is never uploaded.',
  keywords: ['compress pdf', 'reduce pdf size', 'pdf compressor', 'shrink pdf', 'make pdf smaller'],
  alternates: { canonical: 'https://sugesto.xyz/tools/compress-pdf' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
