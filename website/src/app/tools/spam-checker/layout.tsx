import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Email Spam Checker – Will Your Email Go to Spam? Free Test | Sugesto',
  description:
    'Paste your email and see what could send it to spam: trigger words, capitals, images, links, unsubscribe link. Free, and your content stays in your browser.',
  keywords: ['email spam checker', 'spam test', 'spam score', 'email spam words', 'avoid spam folder'],
  alternates: { canonical: 'https://sugesto.xyz/tools/spam-checker' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
