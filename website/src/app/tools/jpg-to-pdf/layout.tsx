import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'JPG to PDF – Convert Images to PDF Free | Sugesto',
  description:
    'Turn JPG, PNG and WebP images into a single PDF document. Choose the order and page size. Free, and your images are never uploaded.',
  keywords: ['jpg to pdf', 'image to pdf', 'png to pdf', 'convert jpg to pdf', 'photos to pdf'],
  alternates: { canonical: 'https://sugesto.xyz/tools/jpg-to-pdf' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
