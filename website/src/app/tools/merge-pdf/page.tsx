'use client'

import { useState } from 'react'
import { Combine, ArrowUp, ArrowDown, X, Loader2, Download, FileText } from 'lucide-react'
import ToolContent from '@/components/tools/ToolContent'
import BrowserToolShell, { FileDrop, ErrorBox, PrimaryButton } from '@/components/tools/BrowserToolShell'
import { loadPdfDocument, pdfBlob, downloadBlob, formatBytes } from '@/lib/browserTools'

interface Item { id: number; file: File }
let nextId = 1

export default function MergePdfPage() {
  const [items, setItems] = useState<Item[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<Blob | null>(null)

  const addFiles = (files: File[]) => {
    const pdfs = files.filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'))
    if (pdfs.length < files.length) setError('Only PDF files can be added.')
    else setError('')
    setResult(null)
    setItems((prev) => [...prev, ...pdfs.map((file) => ({ id: nextId++, file }))])
  }

  const move = (index: number, delta: number) => {
    setResult(null)
    setItems((prev) => {
      const next = [...prev]
      const target = index + delta
      if (target < 0 || target >= next.length) return prev
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  const remove = (id: number) => {
    setResult(null)
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  const merge = async () => {
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const { PDFDocument } = await import('pdf-lib')
      const merged = await PDFDocument.create()
      for (const { file } of items) {
        const src = await loadPdfDocument(file)
        const pages = await merged.copyPages(src, src.getPageIndices())
        pages.forEach((p) => merged.addPage(p))
      }
      setResult(pdfBlob(await merged.save()))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Merging failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <BrowserToolShell
      icon={<Combine className="w-9 h-9 text-sg-teal" />}
      title="Merge PDF"
      subtitle="Combine several PDF files into one, in the order you choose"
      content={<Content />}
    >
      <FileDrop accept="application/pdf,.pdf" multiple label="Drag & drop PDF files or click to browse" hint="Add as many PDFs as you need" onFiles={addFiles} />

      {items.length > 0 && (
        <div className="bg-white rounded-2xl border border-sg-line shadow-sm divide-y divide-gray-100 mb-6">
          {items.map((item, i) => (
            <div key={item.id} className="flex items-center gap-3 px-4 py-3">
              <span className="text-sm text-gray-400 w-6">{i + 1}.</span>
              <FileText className="w-5 h-5 text-red-500 shrink-0" />
              <span className="flex-1 truncate text-gray-800 text-sm">{item.file.name}</span>
              <span className="text-xs text-gray-400">{formatBytes(item.file.size)}</span>
              <button onClick={() => move(i, -1)} disabled={i === 0} className="p-1 text-sg-muted hover:text-sg-teal-dark disabled:opacity-30" aria-label="Move up"><ArrowUp className="w-4 h-4" /></button>
              <button onClick={() => move(i, 1)} disabled={i === items.length - 1} className="p-1 text-sg-muted hover:text-sg-teal-dark disabled:opacity-30" aria-label="Move down"><ArrowDown className="w-4 h-4" /></button>
              <button onClick={() => remove(item.id)} className="p-1 text-sg-muted hover:text-red-600" aria-label="Remove"><X className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}

      <ErrorBox message={error} />

      {items.length > 0 && (
        <div className="flex flex-col items-center gap-4 mb-8">
          {items.length < 2 && <p className="text-sm text-sg-muted">Add at least two PDF files to merge them.</p>}
          <PrimaryButton onClick={merge} disabled={busy || items.length < 2}>
            {busy ? <><Loader2 className="w-5 h-5 animate-spin" /> Merging…</> : <><Combine className="w-5 h-5" /> Merge {items.length} PDFs</>}
          </PrimaryButton>
          {result && (
            <button onClick={() => downloadBlob(result, 'merged.pdf')} className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition">
              <Download className="w-5 h-5" /> Download merged PDF ({formatBytes(result.size)})
            </button>
          )}
        </div>
      )}
    </BrowserToolShell>
  )
}

function Content() {
  return (
    <ToolContent
      schemaId="merge-pdf-faq"
      sections={[
        {
          h2: 'How to merge PDF files',
          content: 'Add your PDF files, put them in the right order with the arrows, then click Merge. The pages of each file are copied one after the other into a single new PDF, which you can download straight away.\n\nThe pages are copied as they are: text stays selectable, links and image quality are kept, and nothing is re-compressed.',
        },
        {
          h2: 'Private by design',
          content: 'The merge happens inside your browser. Your files are not sent to our servers or stored anywhere, which makes the tool safe for contracts, invoices and other confidential documents. It also means there is no upload wait, even for large files.',
        },
      ]}
      faqs={[
        { q: 'Is there a limit on the number of files?', a: 'No fixed limit. Because everything runs on your device, the practical limit depends on your computer or phone memory. Hundreds of pages are usually fine.' },
        { q: 'Can I merge password-protected PDFs?', a: 'No. Remove the password from the file first, then add it again.' },
        { q: 'Are my files uploaded?', a: 'No. The files are read and combined in your browser and never leave your device.' },
        { q: 'Is it free?', a: 'Yes, the tool is free, without registration and without watermark.' },
      ]}
    />
  )
}
