import { Metadata } from 'next';

export const metadata: Metadata = {
  keywords: ['email tools', 'SEO tools', 'PDF tools', 'image tools', 'AI tools', 'email checker', 'compress PDF', 'background remover'],
  openGraph: {
    title: 'Email, SEO, PDF & AI Tools - Sugesto',
    description: 'Email, SEO, PDF, image and audio tools. Most are free and need no account.',
    url: 'https://sugesto.xyz/tools',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Email, SEO, PDF & AI Tools - Sugesto',
    description: 'Email, SEO, PDF, image and audio tools. Most are free and need no account.',
  },
  alternates: {
    canonical: 'https://sugesto.xyz/tools',
  },
};

export default function ToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
