'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Type, Sparkles, Loader2, Copy, Check } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ToolContent from '@/components/tools/ToolContent'
import { analyzeSubject } from '@/lib/emailRules'
import CheckRow from '@/components/tools/CheckRow'
import ToolHero from '@/components/tools/ToolHero'
import { useHandoffText } from '@/lib/handoff'

const API = process.env.NEXT_PUBLIC_API_URL

function scoreColor(score: number) {
  if (score >= 80) return 'text-emerald-600'
  if (score >= 60) return 'text-amber-500'
  return 'text-red-600'
}

export default function EmailSubjectTesterPage() {
  const [subject, setSubject] = useState('')
  useHandoffText((t) => setSubject(t.trim().slice(0, 200)))
  const [preheader, setPreheader] = useState('')
  const [sender, setSender] = useState('')
  const [about, setAbout] = useState('')
  const [ideas, setIdeas] = useState<{ subject: string; why: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')

  const result = useMemo(() => analyzeSubject(subject), [subject])
  const mobileSubject = subject.length > 40 ? `${subject.slice(0, 38)}…` : subject

  const getIdeas = async () => {
    setLoading(true)
    setError('')
    setIdeas([])
    try {
      const res = await fetch(`${API}/marketing/subject-ideas/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, about }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.status === 429) throw new Error('You have reached the limit for AI ideas. Please try again later.')
      if (!res.ok) throw new Error(data.error || 'AI ideas are unavailable right now.')
      setIdeas(data.ideas || [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text)
    setCopied(text)
    setTimeout(() => setCopied(''), 1500)
  }

  return (
    <div className="min-h-screen bg-sg-bg">
      <Navbar />
      <main className="pt-20 pb-16 px-4">
        <div className="max-w-5xl mx-auto">
          <ToolHero bare icon={<Type />} title="Email Subject Line Tester" subtitle={<>Score your subject line, spot spam triggers and get better ideas with AI</>} />

          <div className="bg-white rounded-2xl border border-sg-line shadow-sm p-6 mb-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-sg-body mb-1">Subject line</label>
              <input
                value={subject}
                onChange={(e) => { setSubject(e.target.value); setIdeas([]) }}
                maxLength={150}
                placeholder="e.g. Your 20% discount ends Sunday"
                className="w-full px-4 py-3 border border-sg-line rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-sg-teal"
              />
              <p className="text-xs text-gray-400 mt-1">{result.chars} characters · {result.words} words</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-sg-body mb-1">Preview text <span className="text-gray-400">(optional)</span></label>
                <input value={preheader} onChange={(e) => setPreheader(e.target.value)} maxLength={150} placeholder="The line shown after the subject" className="w-full px-3 py-2 border border-sg-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sg-teal" />
              </div>
              <div>
                <label className="block text-sm font-medium text-sg-body mb-1">Sender name <span className="text-gray-400">(optional)</span></label>
                <input value={sender} onChange={(e) => setSender(e.target.value)} maxLength={40} placeholder="e.g. Sugesto" className="w-full px-3 py-2 border border-sg-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sg-teal" />
              </div>
            </div>
          </div>

          {subject.trim() && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-sg-line shadow-sm p-6">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className={`text-5xl font-bold ${scoreColor(result.score)}`}>{result.score}</span>
                  <span className="text-gray-400">/ 100</span>
                </div>
                <div className="divide-y divide-gray-100">
                  {result.checks.map((c) => <CheckRow key={c.label} c={c} />)}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-sg-line shadow-sm p-6">
                <p className="text-sm font-semibold text-sg-body mb-3">Inbox preview (phone)</p>
                <div className="rounded-xl border border-sg-line bg-sg-soft p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-sg-teal text-white flex items-center justify-center font-semibold">
                      {(sender || 'S').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold text-sg-ink truncate">{sender || 'Your brand'}</span>
                        <span className="text-xs text-gray-400">9:41</span>
                      </div>
                      <p className="text-sm font-medium text-sg-ink truncate">{mobileSubject}</p>
                      <p className="text-xs text-sg-muted truncate">{preheader || 'Add preview text to say more…'}</p>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-3">Phones usually show the first 35–45 characters of the subject.</p>
              </div>
            </div>
          )}

          {subject.trim() && (
            <div className="bg-white rounded-2xl border border-sg-line shadow-sm p-6 mb-8">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-sg-teal" />
                <h2 className="text-lg font-semibold text-sg-ink">Better ideas with AI</h2>
              </div>
              <label className="block text-sm text-sg-muted mb-1">What is the email about? <span className="text-gray-400">(optional, gives better ideas)</span></label>
              <input value={about} onChange={(e) => setAbout(e.target.value)} maxLength={300} placeholder="e.g. 20% off all running shoes until Sunday" className="w-full px-3 py-2 border border-sg-line rounded-lg text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-sg-teal" />
              <button onClick={getIdeas} disabled={loading} className="inline-flex items-center gap-2 px-6 py-2.5 bg-sg-teal hover:bg-sg-teal-dark disabled:bg-gray-300 text-white font-semibold rounded-xl transition">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Writing ideas…</> : <><Sparkles className="w-4 h-4" /> Get 5 AI ideas</>}
              </button>
              {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
              {ideas.length > 0 && (
                <div className="mt-5 divide-y divide-gray-100">
                  {ideas.map((idea) => {
                    const s = analyzeSubject(idea.subject).score
                    return (
                      <div key={idea.subject} className="flex items-center gap-3 py-3">
                        <span className={`w-10 text-center font-bold ${scoreColor(s)}`}>{s}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sg-ink">{idea.subject}</p>
                          <p className="text-xs text-sg-muted">{idea.why}</p>
                        </div>
                        <button onClick={() => copy(idea.subject)} className="p-2 text-gray-400 hover:text-sg-teal-dark" aria-label="Copy">
                          {copied === idea.subject ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                        </button>
                        <button onClick={() => setSubject(idea.subject)} className="text-xs font-medium text-sg-teal hover:text-sg-teal-dark">Test it</button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          <p className="text-center text-sm text-sg-muted">
            Want to check the whole email? Try the <Link href="/tools/spam-checker" className="text-sg-teal hover:underline">Email Spam Checker</Link>.
          </p>
        </div>
      </main>

      <ToolContent
        schemaId="subject-tester-faq"
        sections={[
          {
            h2: 'What makes a good email subject line?',
            content: 'The subject line decides whether your email is opened, ignored or sent to spam. The best subject lines are short (30 to 50 characters), specific about what the reader gets, and written like a person would write them: no capitals, no "!!!", no "FREE MONEY".\n\nThe tester checks your subject instantly against the rules used by spam filters and email marketers: length, spam trigger words, capitals, punctuation, emojis, personal tone and numbers. You also see how it will look in a phone inbox, next to your sender name and preview text.',
          },
          {
            h2: 'Get better subject lines with AI',
            content: 'Describe what your email is about and the AI writes five alternative subject lines, each with a short explanation and its own score. Pick the one you like, test it, or use two of them for an A/B test with your email platform.',
          },
        ]}
        faqs={[
          { q: 'What is the ideal length for an email subject line?', a: 'Between 30 and 50 characters, or about 4 to 9 words. Phones only show the first 35 to 45 characters, so put the most important words first.' },
          { q: 'Which words trigger spam filters?', a: 'Words linked to money, pressure and tricks: "free", "cash", "act now", "guaranteed", "winner", "click here", and words in capitals. One word alone rarely sends an email to spam, but several of them together increase the risk.' },
          { q: 'Should I use emojis in subject lines?', a: 'One relevant emoji can help your email stand out. More than two looks spammy, and some email apps display them badly.' },
          { q: 'Does a high score guarantee a good open rate?', a: 'No. The score follows proven best practices, but open rates also depend on your sender reputation, your list quality and how relevant the email is for your readers.' },
        ]}
      />
      <Footer />
    </div>
  )
}
