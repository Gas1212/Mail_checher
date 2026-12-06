import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Schema Markup Generator – Free JSON-LD for FAQ, Product, Business | Sugesto',
  description:
    'Create JSON-LD structured data for Google rich results: FAQ, Local Business, Organization, Product with stars and price, Article. Free, copy and paste.',
  keywords: ['schema markup generator', 'json-ld generator', 'structured data generator', 'faq schema', 'local business schema', 'product schema'],
  alternates: { canonical: 'https://sugesto.xyz/tools/schema-generator' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
