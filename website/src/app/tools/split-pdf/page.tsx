'use client'

import { useEffect, useState } from 'react'
import { Scissors, Loader2, Download, FileText } from 'lucide-react'
import ToolContent from '@/components/tools/ToolContent'
import BrowserToolShell, { FileDrop, ErrorBox, PrimaryButton } from '@/components/tools/BrowserToolShell'
import { loadPdfDocument, pdfBlob, downloadBlob, formatBytes, baseName, parsePageRanges } from '@/lib/browserTools'

type Mode = 'extract' | 'each'
interface Part { name: string; blob: Blob }

export default function SplitPdfPage() {
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [mode, setMode] = useState<Mode>('extract')
  const [ranges, setRanges] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [parts, setParts] = useState<Part[]>([])

  useEffect(() => {
    if (!file) return
    let cancelled = false
    loadPdfDocument(file)
      .then((doc) => { if (!cancelled) { setPageCount(doc.getPageCount()); setRanges(`1-${doc.getPageCount()}`) } })
      .catch((e) => { if (!cancelled) { setError(e.message); setFile(null) } })
    return () => { cancelled = true }
  }, [file])

  const choose = (files: File[]) => {
    setError('')
    setParts([])
    setPageCount(0)
    setFile(files[0])
  }

  const split = async () => {
    if (!file) return
    setBusy(true)
    setError('')
    setParts([])
    try {
      const { PDFDocument } = await import('pdf-lib')
      const src = await loadPdfDocument(file)
      const name = baseName(file.name)
      const out: Part[] = []
      if (mode === 'extract') {
        const indices = parsePageRanges(ranges, pageCount)
        const doc = await PDFDocument.create()
        const pages = await doc.copyPages(src, indices)
        pages.forEach((p) => doc.addPage(p))
        out.push({ name: `${name}-pages.pdf`, blob: pdfBlob(await doc.save()) })
      } else {
        for (let i = 0; i < pageCount; i++) {
          const doc = await PDFDocument.create()
          const [page] = await doc.copyPages(src, [i])
          doc.addPage(page)
          out.push({ name: `${name}-page-${i + 1}.pdf`, blob: pdfBlob(await doc.save()) })
        }
      }
      setParts(out)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Splitting failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <BrowserToolShell
      icon={<Scissors className="w-9 h-9 text-sg-teal" />}
      title="Split PDF"
      subtitle="Extract the pages you need, or save every page as a separate PDF"
      content={<Content />}
    >
      <FileDrop accept="application/pdf,.pdf" label={file ? 'Choose another PDF' : 'Drag & drop a PDF or click to browse'} hint="One PDF file" onFiles={choose} />

      {file && (
        <div className="bg-white rounded-2xl border border-sg-line shadow-sm p-6 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <FileText className="w-5 h-5 text-red-500" />
            <span className="flex-1 truncate font-medium text-gray-800">{file.name}</span>
            <span className="text-sm text-sg-muted">{pageCount ? `${pageCount} pages` : 'Reading…'}</span>
          </div>
          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="radio" checked={mode === 'extract'} onChange={() => { setMode('extract'); setParts([]) }} className="mt-1" />
              <span>
                <span className="font-medium text-gray-800">Extract pages into one PDF</span>
                {mode === 'extract' && (
                  <span className="block mt-2">
                    <input
                      value={ranges}
                      onChange={(e) => { setRanges(e.target.value); setParts([]) }}
                      placeholder="e.g. 1-3, 5, 8-10"
                      className="w-full sm:w-72 px-3 py-2 border border-sg-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sg-teal"
                    />
                    <span className="block text-xs text-gray-400 mt-1">Pages and ranges separated by commas, e.g. 1-3, 5</span>
                  </span>
                )}
              </span>
            </label>
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="radio" checked={mode === 'each'} onChange={() => { setMode('each'); setParts([]) }} className="mt-1" />
              <span className="font-medium text-gray-800">Save every page as a separate PDF</span>
            </label>
          </div>
        </div>
      )}

      <ErrorBox message={error} />

      {file && pageCount > 0 && (
        <div className="flex justify-center mb-8">
          <PrimaryButton onClick={split} disabled={busy}>
            {busy ? <><Loader2 className="w-5 h-5 animate-spin" /> Splitting…</> : <><Scissors className="w-5 h-5" /> Split PDF</>}
          </PrimaryButton>
        </div>
      )}

      {parts.length > 0 && (
        <div className="bg-white rounded-2xl border border-sg-line shadow-sm divide-y divide-gray-100 mb-8">
          {parts.map((p) => (
            <div key={p.name} className="flex items-center gap-3 px-4 py-3">
              <FileText className="w-5 h-5 text-red-500 shrink-0" />
              <span className="flex-1 truncate text-sm text-gray-800">{p.name}</span>
              <span className="text-xs text-gray-400">{formatBytes(p.blob.size)}</span>
              <button onClick={() => downloadBlob(p.blob, p.name)} className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-900">
                <Download className="w-4 h-4" /> Download
              </button>
            </div>
          ))}
        </div>
      )}
    </BrowserToolShell>
  )
}

function Content() {
  return (
    <ToolContent
      schemaId="split-pdf-faq"
      sections={[
        {
          h2: 'How to split a PDF',
          content: 'Open your PDF, then choose what you want: extract some pages into a new PDF (for example 1-3, 5), or save every page as its own PDF file. Click Split PDF and download the result.\n\nPages are copied without any change in quality: text stays selectable and images are not re-compressed. You can also reorder pages by typing them in a different order, for example 3, 1, 2.',
        },
        {
          h2: 'Your file stays on your device',
          content: 'The PDF is processed inside your browser and is never uploaded to a server. This keeps confidential documents private and makes splitting instant, whatever the size of the file.',
        },
      ]}
      faqs={[
        { q: 'How do I extract only some pages?', a: 'Choose "Extract pages into one PDF" and type the pages you want, separated by commas. Use a dash for a range: 1-3, 5, 8-10.' },
        { q: 'Can I split a password-protected PDF?', a: 'No. Remove the password from the file first.' },
        { q: 'Is the quality reduced?', a: 'No. Pages are copied exactly as they are in the original file.' },
        { q: 'Is it free?', a: 'Yes, free, without registration and without watermark.' },
      ]}
    />
  )
}
