'use client'

import { useEffect, useState } from 'react'
import { FileImage, Loader2, Download } from 'lucide-react'
import ToolContent from '@/components/tools/ToolContent'
import BrowserToolShell, { FileDrop, ErrorBox, PrimaryButton } from '@/components/tools/BrowserToolShell'
import { openPdfForRendering, renderPage, canvasToBlob, downloadBlob, baseName } from '@/lib/browserTools'

const MAX_PAGES = 100
interface Img { name: string; url: string; blob: Blob }

export default function PdfToJpgPage() {
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const [images, setImages] = useState<Img[]>([])
  const [note, setNote] = useState('')

  // free the previews when they are replaced
  useEffect(() => () => images.forEach((i) => URL.revokeObjectURL(i.url)), [images])

  const choose = (files: File[]) => {
    setFile(files[0])
    setError('')
    setNote('')
    setImages([])
  }

  const convert = async () => {
    if (!file) return
    setBusy(true)
    setError('')
    setNote('')
    setImages([])
    try {
      setProgress('Opening PDF…')
      const pdf = await openPdfForRendering(file)
      const total = Math.min(pdf.numPages, MAX_PAGES)
      if (pdf.numPages > MAX_PAGES) setNote(`Only the first ${MAX_PAGES} pages were converted. Use Split PDF to convert the rest.`)
      const out: Img[] = []
      for (let n = 1; n <= total; n++) {
        setProgress(`Converting page ${n} of ${total}…`)
        const { canvas } = await renderPage(pdf, n, 2)
        const blob = await canvasToBlob(canvas, 'image/jpeg', 0.9)
        canvas.width = canvas.height = 0
        out.push({ name: `${baseName(file.name)}-page-${n}.jpg`, url: URL.createObjectURL(blob), blob })
      }
      await pdf.destroy()
      setImages(out)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Conversion failed.')
    } finally {
      setBusy(false)
      setProgress('')
    }
  }

  const downloadAll = async () => {
    for (const img of images) {
      downloadBlob(img.blob, img.name)
      await new Promise((r) => setTimeout(r, 400))
    }
  }

  return (
    <BrowserToolShell
      icon={<FileImage className="w-9 h-9 text-sg-teal" />}
      title="PDF to JPG"
      subtitle="Turn every page of a PDF into a high-quality JPG image"
      content={<Content />}
    >
      <FileDrop accept="application/pdf,.pdf" label={file ? `Selected: ${file.name} — choose another` : 'Drag & drop a PDF or click to browse'} hint="One PDF file" onFiles={choose} />

      <ErrorBox message={error} />

      {file && (
        <div className="flex justify-center mb-8">
          <PrimaryButton onClick={convert} disabled={busy}>
            {busy ? <><Loader2 className="w-5 h-5 animate-spin" /> {progress || 'Working…'}</> : <><FileImage className="w-5 h-5" /> Convert to JPG</>}
          </PrimaryButton>
        </div>
      )}

      {note && <p className="text-sm text-amber-700 text-center mb-4">{note}</p>}

      {images.length > 0 && (
        <>
          {images.length > 1 && (
            <div className="flex flex-col items-center mb-6 gap-1">
              <button onClick={downloadAll} className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition">
                <Download className="w-5 h-5" /> Download all {images.length} images
              </button>
              <span className="text-xs text-gray-400">Your browser may ask you to allow several downloads.</span>
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
            {images.map((img, i) => (
              <div key={img.name} className="bg-white rounded-xl border border-sg-line shadow-sm overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={`Page ${i + 1}`} className="w-full h-48 object-contain bg-sg-soft" />
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-sm text-sg-muted">Page {i + 1}</span>
                  <button onClick={() => downloadBlob(img.blob, img.name)} className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-900">
                    <Download className="w-4 h-4" /> JPG
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </BrowserToolShell>
  )
}

function Content() {
  return (
    <ToolContent
      schemaId="pdf-to-jpg-faq"
      sections={[
        {
          h2: 'Convert PDF pages to images',
          content: 'Open a PDF and click Convert: each page becomes a sharp JPG image (about 144 dpi), ready to post on social media, insert in a presentation or send in a chat app. Download the pages one by one, or all at once.\n\nThe conversion runs in your browser, so your document is never uploaded and stays private.',
        },
      ]}
      faqs={[
        { q: 'What resolution are the images?', a: 'Pages are rendered at twice the standard screen size (about 144 dpi). An A4 page gives an image of about 1190 × 1684 pixels.' },
        { q: 'Is there a page limit?', a: 'Up to 100 pages are converted at a time. For longer documents, split the PDF first with our Split PDF tool.' },
        { q: 'Is my PDF uploaded?', a: 'No. Everything happens in your browser and the file never leaves your device.' },
        { q: 'Is it free?', a: 'Yes, free, without registration and without watermark.' },
      ]}
    />
  )
}
