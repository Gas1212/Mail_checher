import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'PDF to JPG – Convert PDF Pages to Images Free | Sugesto',
  description:
    'Convert each page of a PDF into a high-quality JPG image. Free, no registration, no watermark. The conversion runs in your browser.',
  keywords: ['pdf to jpg', 'pdf to image', 'convert pdf to jpg', 'pdf to jpeg'],
  alternates: { canonical: 'https://sugesto.xyz/tools/pdf-to-jpg' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
