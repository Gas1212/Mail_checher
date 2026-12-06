import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Email Subject Line Tester – Free Score & AI Ideas | Sugesto',
  description:
    'Test your email subject line: score, length, spam trigger words, inbox preview on mobile, and 5 better subject lines written by AI. Free.',
  keywords: ['email subject line tester', 'subject line checker', 'email subject line grader', 'spam words', 'subject line ideas'],
  alternates: { canonical: 'https://sugesto.xyz/tools/email-subject-tester' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
