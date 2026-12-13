'use client'

import { useEffect, useRef } from 'react'

// Passes what the visitor pasted or dropped on the home page to the tool they open next,
// so they do not have to give it twice. Files stay in this browser tab's memory: they are
// never read here nor sent anywhere. Text is also kept in sessionStorage for a short time,
// in case the tool page is loaded by a full page load.

interface Handoff {
  text?: string
  file?: File
  at: number
}

const KEY = 'sugesto-handoff'
const MAX_AGE_MS = 60_000

let pending: Handoff | null = null

export function setHandoff(h: { text?: string; file?: File }) {
  pending = { ...h, at: Date.now() }
  try {
    if (h.text && !h.file) sessionStorage.setItem(KEY, JSON.stringify({ text: h.text, at: pending.at }))
    else sessionStorage.removeItem(KEY)
  } catch {}
}

function clear() {
  pending = null
  try { sessionStorage.removeItem(KEY) } catch {}
}

/** True when the file fits an <input accept="..."> list such as "application/pdf,.pdf" or "image/*". */
export function fileMatches(file: File, accept?: string) {
  if (!accept) return true
  const name = file.name.toLowerCase()
  const type = (file.type || '').toLowerCase()
  return accept.split(',').map((a) => a.trim().toLowerCase()).some((a) =>
    a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? type.startsWith(a.slice(0, -1)) : type === a,
  )
}

function takeFile(accept?: string): File | null {
  if (!pending?.file || Date.now() - pending.at > MAX_AGE_MS) return null
  if (!fileMatches(pending.file, accept)) return null
  const f = pending.file
  clear()
  return f
}

function takeText(): string | null {
  let h: Handoff | null = pending
  if (!h) {
    try { h = JSON.parse(sessionStorage.getItem(KEY) || 'null') } catch { h = null }
  }
  if (!h?.text || h.file || Date.now() - h.at > MAX_AGE_MS) return null
  clear()
  return h.text
}

/** Runs `apply` once, on the first render, with the file handed over from the home page. */
export function useHandoffFile(apply: (f: File) => void, accept?: string) {
  const ref = useRef(apply)
  ref.current = apply
  useEffect(() => {
    const f = takeFile(accept)
    if (f) ref.current(f)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

/** Runs `apply` once, on the first render, with the text handed over from the home page. */
export function useHandoffText(apply: (t: string) => void) {
  const ref = useRef(apply)
  ref.current = apply
  useEffect(() => {
    const t = takeText()
    if (t) ref.current(t)
  }, [])
}

/** "hello@acme.com" or "https://www.acme.com/page" -> "acme.com" style domain. */
export function toDomain(s: string) {
  const t = s.trim()
  if (t.includes('@') && !t.includes('/')) return t.split('@').pop() || t
  try { return new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`).hostname.replace(/^www\./, '') } catch { return t }
}

/** Adds https:// when a link was typed without it. */
export function toUrl(s: string) {
  const t = s.trim()
  return /^https?:\/\//i.test(t) ? t : `https://${t}`
}
