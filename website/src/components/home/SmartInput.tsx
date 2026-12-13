'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Lock, Upload } from 'lucide-react'
import { ALL_TOOLS, type CatalogTool } from '@/lib/toolsCatalog'
import { setHandoff } from '@/lib/handoff'

const byName = (names: string[]) =>
  names.map((n) => ALL_TOOLS.find((t) => t.name === n)).filter(Boolean) as CatalogTool[]

/** Guesses what was pasted and which tools fit it. */
function detect(value: string): { kind: string; tools: CatalogTool[] } {
  const s = value.trim()
  if (!s) return { kind: 'Waiting for input', tools: byName(['Email Validator', 'Compress PDF', 'Background Remover']) }
  if (/\.pdf$/i.test(s)) return { kind: 'Detected: PDF file', tools: byName(['Compress PDF', 'Merge PDF', 'Split PDF', 'PDF to JPG']) }
  if (/\.(jpe?g|png|webp)$/i.test(s)) return { kind: 'Detected: image', tools: byName(['Background Remover', 'Object Remover', 'Image Upscaler', 'JPG to PDF']) }
  if (/\.(mp3|wav|m4a|ogg|webm)$/i.test(s)) return { kind: 'Detected: audio file', tools: byName(['Voice to Text']) }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return { kind: 'Detected: email address', tools: byName(['Email Validator', 'MX Lookup', 'Role Account Detector']) }
  if (/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(s)) return { kind: 'Detected: website', tools: byName(['Sitemap Finder', 'Schema Markup Generator', 'Blacklist Checker', 'URL Shortener']) }
  return { kind: 'Detected: text', tools: byName(['Email Subject Line Tester', 'Email Spam Checker', 'Translator', 'Text to Speech']) }
}

const EXAMPLES: [string, string][] = [
  ['an email', 'hello@acme-studio.com'],
  ['a website', 'acme-studio.com'],
  ['a subject line', 'Last chance: 20% off ends tonight'],
  ['a PDF', 'invoice-december.pdf'],
]

export default function SmartInput() {
  const router = useRouter()
  const [value, setValue] = useState('')
  // The real file, kept to open it in the chosen tool. It is not read or sent.
  const [file, setFile] = useState<File | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const { kind, tools } = detect(value)
  const live = value.trim() !== ''

  // The file name is used to suggest a tool; the file itself is handed to that tool when it opens.
  const takeFile = (f?: File) => { if (f) { setFile(f); setValue(f.name) } }
  const type = (v: string) => { setFile(null); setValue(v) }
  const open = (href: string) => {
    if (file && file.name === value) setHandoff({ file })
    else if (live) setHandoff({ text: value })
    router.push(href)
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); takeFile(e.dataTransfer.files[0]) }}
      className={`rounded-mod border-[1.5px] bg-white p-4 shadow-mod transition-colors duration-150 ease-out-quad sm:p-5 ${
        live || over ? 'border-solid border-sg-teal' : 'border-dashed border-[#B9BEB5]'
      }`}
    >
      <form
        onSubmit={(e) => { e.preventDefault(); if (live && tools[0]) open(tools[0].href) }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <label className="flex-1">
          <span className="sr-only">Paste, type or drop a file</span>
          <input
            value={value}
            onChange={(e) => type(e.target.value)}
            placeholder="Paste, type or drop a file"
            className="h-12 w-full rounded-[10px] border border-sg-line bg-sg-soft px-4 font-mono text-[15px] text-sg-ink placeholder:font-sans placeholder:text-sg-muted focus:border-sg-teal focus:bg-white focus:outline-none focus:ring-2 focus:ring-sg-teal/25"
          />
        </label>
        <input ref={fileRef} type="file" className="hidden" onChange={(e) => { takeFile(e.target.files?.[0]); e.target.value = '' }} />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border border-[#C9CDC5] bg-white px-4 font-semibold text-sg-ink transition-colors duration-150 hover:border-sg-ink"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          Choose file
        </button>
      </form>

      <div className="mt-4 flex items-center gap-2 font-mono text-xs font-medium" aria-live="polite">
        <span className={`h-2 w-2 rounded-full ${live ? 'bg-sg-signal' : 'bg-[#C9CDC5]'}`} aria-hidden="true" />
        <span className={live ? 'text-sg-ink' : 'text-sg-muted'}>{kind}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {tools.map((t, i) => {
          const first = i === 0 && live
          return (
            <a
              key={t.href}
              href={t.href}
              onClick={(e) => { e.preventDefault(); open(t.href) }}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-colors duration-150 ${
                first ? 'bg-sg-teal text-white hover:bg-sg-teal-dark' : 'bg-sg-hair text-sg-ink hover:bg-sg-chip'
              }`}
            >
              {t.name}
              {first && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </a>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-sg-hair pt-4">
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-sg-muted">
          <span>Try:</span>
          {EXAMPLES.map(([label, val], i) => (
            <span key={label}>
              <button type="button" onClick={() => type(val)} className="font-medium text-sg-teal hover:text-sg-teal-dark">
                {label}
              </button>
              {i < EXAMPLES.length - 1 && ','}
            </span>
          ))}
        </div>
        <p className="flex items-center gap-1.5 font-mono text-xs font-medium text-sg-browser-text">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          PDF files stay on your device
        </p>
      </div>
    </div>
  )
}
