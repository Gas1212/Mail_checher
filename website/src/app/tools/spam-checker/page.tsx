'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ShieldAlert, Search } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ToolContent from '@/components/tools/ToolContent'
import CheckRow from '@/components/tools/CheckRow'
import { analyzeEmail } from '@/lib/emailRules'
import ToolHero from '@/components/tools/ToolHero'
import { useHandoffText } from '@/lib/handoff'

type Result = ReturnType<typeof analyzeEmail>

const LEVELS = {
  low: { label: 'Low spam risk', color: 'text-emerald-600', bar: 'bg-emerald-500', text: 'Your email looks clean. Make sure your domain is authenticated (SPF, DKIM, DMARC) and your list is verified.' },
  medium: { label: 'Medium spam risk', color: 'text-amber-500', bar: 'bg-amber-500', text: 'Some elements could send your email to spam. Fix the points in red and orange below.' },
  high: { label: 'High spam risk', color: 'text-red-600', bar: 'bg-red-500', text: 'This email is likely to be filtered. Fix the points in red before sending it.' },
} as const

export default function SpamCheckerPage() {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  useHandoffText((t) => (t.length < 150 && !t.includes('\n') ? setSubject(t.trim()) : setBody(t)))
  const [result, setResult] = useState<Result | null>(null)

  const check = () => setResult(analyzeEmail(subject, body))
  const level = result ? LEVELS[result.level as keyof typeof LEVELS] : null

  return (
    <div className="min-h-screen bg-sg-bg">
      <Navbar />
      <main className="pt-20 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <ToolHero bare icon={<ShieldAlert />} title="Email Spam Checker" subtitle={<>Paste your email and find out what could send it to the spam folder</>} />

          <div className="bg-white rounded-2xl border border-sg-line shadow-sm p-6 mb-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-sg-body mb-1">Subject line</label>
              <input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={200} placeholder="Your email subject" className="w-full px-4 py-2.5 border border-sg-line rounded-xl focus:outline-none focus:ring-2 focus:ring-sg-teal" />
            </div>
            <div>
              <label className="block text-sm font-medium text-sg-body mb-1">Email content <span className="text-gray-400">(plain text or HTML)</span></label>
              <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={12} maxLength={200000} placeholder="Paste the full content of your email here…" className="w-full px-4 py-3 border border-sg-line rounded-xl font-mono text-sm focus:outline-none focus:ring-2 focus:ring-sg-teal" />
            </div>
            <div className="flex justify-center">
              <button onClick={check} disabled={!body.trim()} className="inline-flex items-center gap-2 px-8 py-3 bg-sg-teal hover:bg-sg-teal-dark disabled:bg-gray-300 text-white font-semibold rounded-xl transition shadow-md">
                <Search className="w-5 h-5" /> Check my email
              </button>
            </div>
          </div>

          {result && level && (
            <div className="bg-white rounded-2xl border border-sg-line shadow-sm p-6 mb-8">
              <p className={`text-2xl font-bold ${level.color}`}>{level.label}</p>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden my-3">
                <div className={`h-full ${level.bar}`} style={{ width: `${Math.max(4, result.risk)}%` }} />
              </div>
              <p className="text-sg-muted mb-4">{level.text}</p>
              <div className="divide-y divide-gray-100">
                {result.checks.map((c) => <CheckRow key={c.label} c={c} />)}
              </div>
              <p className="text-xs text-gray-400 mt-4">
                This check looks at the content of the email. Delivery also depends on your domain setup and sender reputation:
                check your domain with our <Link href="/tools/blacklist-checker" className="text-sg-teal hover:underline">Blacklist Checker</Link> and{' '}
                <Link href="/tools/spf-generator" className="text-sg-teal hover:underline">SPF Generator</Link>.
              </p>
            </div>
          )}
        </div>
      </main>

      <ToolContent
        schemaId="spam-checker-faq"
        sections={[
          {
            h2: 'Why do emails go to spam?',
            content: 'Spam filters look at three things: who sends the email (domain authentication and reputation), who receives it (a clean, verified list) and what the email contains. This tool checks the content part: trigger words, capitals and exclamation marks, the balance between text and images, shortened or suspicious links, hidden text and the presence of an unsubscribe link.\n\nThe analysis runs in your browser. Your email content is not sent to our servers.',
          },
          {
            h2: 'How to keep your emails out of spam',
            content: 'Write like a person, not like an advert: clear subject, real text, one main call to action. Always include an unsubscribe link, use links on your own domain instead of link shorteners, and keep a good balance of text and images.\n\nOn the technical side, set up SPF, DKIM and DMARC for your domain, and remove invalid addresses from your list before each campaign: bounces quickly damage your reputation with Gmail, Outlook and Yahoo.',
          },
        ]}
        faqs={[
          { q: 'Is this spam test reliable?', a: 'It checks the content signals used by most spam filters and gives you a clear risk estimate. Real delivery also depends on your sender reputation and domain authentication, which no content check can measure.' },
          { q: 'Is my email content stored?', a: 'No. The analysis runs entirely in your browser and nothing is sent to our servers.' },
          { q: 'Why does an unsubscribe link matter?', a: 'Marketing emails must include one by law in most countries, and Gmail and Yahoo require an easy unsubscribe for bulk senders. Without it, people click "spam" instead, which hurts your reputation.' },
          { q: 'Can I check HTML emails?', a: 'Yes. Paste the HTML code of your email: the tool reads the text, links and images inside it.' },
        ]}
      />
      <Footer />
    </div>
  )
}
