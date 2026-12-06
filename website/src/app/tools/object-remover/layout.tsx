import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Object Remover – Erase Objects & People from Photos Free | Sugesto',
  description:
    'Remove unwanted objects, people and text from photos with AI, free. Paint over what you want to erase. Runs in your browser: your photo is never uploaded.',
  keywords: ['object remover', 'remove object from photo', 'remove person from photo', 'AI eraser', 'magic eraser', 'cleanup pictures'],
  alternates: { canonical: 'https://sugesto.xyz/tools/object-remover' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
