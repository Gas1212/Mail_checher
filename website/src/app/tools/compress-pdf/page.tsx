'use client'

import { useState } from 'react'
import { Minimize2, Loader2, Download, FileText } from 'lucide-react'
import ToolContent from '@/components/tools/ToolContent'
import BrowserToolShell, { FileDrop, ErrorBox, PrimaryButton } from '@/components/tools/BrowserToolShell'
import { openPdfForRendering, renderPage, canvasToBlob, pdfBlob, downloadBlob, formatBytes, baseName } from '@/lib/browserTools'

const LEVELS = {
  strong: { label: 'Strong', hint: 'Smallest file, lower image quality', scale: 1.0, quality: 0.5 },
  balanced: { label: 'Balanced', hint: 'Good quality, much smaller file', scale: 1.5, quality: 0.65 },
  light: { label: 'Light', hint: 'Best quality, smaller file', scale: 2.0, quality: 0.8 },
} as const
type Level = keyof typeof LEVELS

export default function CompressPdfPage() {
  const [file, setFile] = useState<File | null>(null)
  const [level, setLevel] = useState<Level>('balanced')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState<Blob | null>(null)

  const choose = (files: File[]) => {
    setFile(files[0])
    setError('')
    setResult(null)
  }

  const compress = async () => {
    if (!file) return
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const { PDFDocument } = await import('pdf-lib')
      setProgress('Opening PDF…')
      const pdf = await openPdfForRendering(file)
      const out = await PDFDocument.create()
      const { scale, quality } = LEVELS[level]
      for (let n = 1; n <= pdf.numPages; n++) {
        setProgress(`Compressing page ${n} of ${pdf.numPages}…`)
        const { canvas, widthPt, heightPt } = await renderPage(pdf, n, scale)
        const jpg = await canvasToBlob(canvas, 'image/jpeg', quality)
        const image = await out.embedJpg(await jpg.arrayBuffer())
        const page = out.addPage([widthPt, heightPt])
        page.drawImage(image, { x: 0, y: 0, width: widthPt, height: heightPt })
        canvas.width = canvas.height = 0
      }
      await pdf.destroy()
      setResult(pdfBlob(await out.save()))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Compression failed.')
    } finally {
      setBusy(false)
      setProgress('')
    }
  }

  const saved = file && result ? Math.round((1 - result.size / file.size) * 100) : 0

  return (
    <BrowserToolShell
      icon={<Minimize2 className="w-9 h-9 text-sg-teal" />}
      title="Compress PDF"
      subtitle="Reduce the size of a PDF to send it by email or upload it more easily"
      content={<Content />}
    >
      <FileDrop accept="application/pdf,.pdf" label={file ? 'Choose another PDF' : 'Drag & drop a PDF or click to browse'} hint="One PDF file" onFiles={choose} />

      {file && (
        <div className="bg-white rounded-2xl border border-sg-line shadow-sm p-6 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <FileText className="w-5 h-5 text-red-500" />
            <span className="flex-1 truncate font-medium text-gray-800">{file.name}</span>
            <span className="text-sm text-sg-muted">{formatBytes(file.size)}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(Object.keys(LEVELS) as Level[]).map((key) => (
              <button
                key={key}
                onClick={() => { setLevel(key); setResult(null) }}
                className={`text-left p-4 rounded-xl border-2 transition ${level === key ? 'border-sg-teal bg-sg-teal-soft' : 'border-sg-line hover:border-sg-line'}`}
              >
                <span className="block font-semibold text-sg-ink">{LEVELS[key].label}</span>
                <span className="block text-xs text-sg-muted mt-1">{LEVELS[key].hint}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <ErrorBox message={error} />

      {file && (
        <div className="flex flex-col items-center gap-4 mb-8">
          <PrimaryButton onClick={compress} disabled={busy}>
            {busy ? <><Loader2 className="w-5 h-5 animate-spin" /> {progress || 'Working…'}</> : <><Minimize2 className="w-5 h-5" /> Compress PDF</>}
          </PrimaryButton>
          {result && file && (
            saved > 0 ? (
              <div className="text-center">
                <p className="text-sg-body mb-3">
                  {formatBytes(file.size)} → <strong>{formatBytes(result.size)}</strong> <span className="text-emerald-700 font-semibold">(−{saved}%)</span>
                </p>
                <button onClick={() => downloadBlob(result, `${baseName(file.name)}-compressed.pdf`)} className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition">
                  <Download className="w-5 h-5" /> Download compressed PDF
                </button>
              </div>
            ) : (
              <p className="text-sg-muted text-center max-w-md">
                This PDF is already well optimized: the compressed version would not be smaller. Try the &quot;Strong&quot; level, or keep your original file.
              </p>
            )
          )}
          <p className="text-xs text-gray-400 text-center max-w-md">
            Compression turns each page into an optimized image: the text will look the same but will no longer be selectable or searchable.
          </p>
        </div>
      )}
    </BrowserToolShell>
  )
}

function Content() {
  return (
    <ToolContent
      schemaId="compress-pdf-faq"
      sections={[
        {
          h2: 'How PDF compression works',
          content: 'Scanned documents and PDFs full of photos are often far heavier than they need to be. The compressor redraws each page at a sensible resolution and saves it as an optimized image, which usually divides the file size by 2 to 10.\n\nChoose Strong for the smallest file, Balanced for everyday use, or Light when the document must stay very sharp. If the result would not be smaller than your original, the tool tells you instead of giving you a bigger file.',
        },
        {
          h2: 'When to use it',
          content: 'Compression is ideal for scans, photo reports, brochures and forms that are too heavy to attach to an email or to upload on a website with a size limit. Because pages become images, the text is no longer selectable: keep your original file if you need to copy text from it.\n\nEverything happens in your browser. Your PDF is never uploaded, so confidential documents stay on your device.',
        },
      ]}
      faqs={[
        { q: 'How much smaller will my PDF be?', a: 'It depends on the content. Scans and documents with photos often shrink by 50 to 90%. PDFs that only contain text are usually already small and may not get smaller.' },
        { q: 'Will I still be able to select the text?', a: 'No. Each page is turned into an image to save space. Keep the original if you need to copy or search the text.' },
        { q: 'Is my PDF uploaded?', a: 'No. The compression runs in your browser and the file never leaves your device.' },
        { q: 'Is it free?', a: 'Yes, free, without registration and without watermark.' },
      ]}
    />
  )
}
