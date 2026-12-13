import type { Metadata } from 'next'

// The list is loaded in the browser and is still short: keep the page out of search results for now.
export const metadata: Metadata = {
  title: 'Web Directory',
  description: 'A directory of websites submitted by the Sugesto community.',
  alternates: { canonical: 'https://sugesto.xyz/directory' },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
