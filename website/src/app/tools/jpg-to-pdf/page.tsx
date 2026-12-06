'use client'

import { useEffect, useState } from 'react'
import { ImagePlus, ArrowUp, ArrowDown, X, Loader2, Download } from 'lucide-react'
import ToolContent from '@/components/tools/ToolContent'
import BrowserToolShell, { FileDrop, ErrorBox, PrimaryButton } from '@/components/tools/BrowserToolShell'
import { canvasToBlob, pdfBlob, downloadBlob, formatBytes } from '@/lib/browserTools'

interface Item { id: number; file: File; url: string }
type PageSize = 'a4' | 'fit'
let nextId = 1

const A4: [number, number] = [595.28, 841.89]
const MARGIN = 28

export default function JpgToPdfPage() {
  const [items, setItems] = useState<Item[]>([])
  const [pageSize, setPageSize] = useState<PageSize>('a4')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<Blob | null>(null)

  useEffect(() => () => items.forEach((i) => URL.revokeObjectURL(i.url)), []) // eslint-disable-line react-hooks/exhaustive-deps

  const addFiles = (files: File[]) => {
    const imgs = files.filter((f) => f.type.startsWith('image/'))
    setError(imgs.length < files.length ? 'Only image files (JPG, PNG, WebP) can be added.' : '')
    setResult(null)
    setItems((prev) => [...prev, ...imgs.map((file) => ({ id: nextId++, file, url: URL.createObjectURL(file) }))])
  }

  const move = (index: number, delta: number) => {
    setResult(null)
    setItems((prev) => {
      const next = [...prev]
      const t = index + delta
      if (t < 0 || t >= next.length) return prev
      ;[next[index], next[t]] = [next[t], next[index]]
      return next
    })
  }

  const remove = (id: number) => {
    setResult(null)
    setItems((prev) => {
      const gone = prev.find((i) => i.id === id)
      if (gone) URL.revokeObjectURL(gone.url)
      return prev.filter((i) => i.id !== id)
    })
  }

  const build = async () => {
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const { PDFDocument } = await import('pdf-lib')
      const doc = await PDFDocument.create()
      for (const { file } of items) {
        let image
        if (file.type === 'image/jpeg') {
          image = await doc.embedJpg(await file.arrayBuffer())
        } else if (file.type === 'image/png') {
          image = await doc.embedPng(await file.arrayBuffer())
        } else {
          // WebP, GIF, etc.: convert to JPG first
          const bitmap = await createImageBitmap(file)
          const canvas = document.createElement('canvas')
          canvas.width = bitmap.width
          canvas.height = bitmap.height
          const ctx = canvas.getContext('2d')!
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(0, 0, canvas.width, canvas.height)
          ctx.drawImage(bitmap, 0, 0)
          image = await doc.embedJpg(await (await canvasToBlob(canvas, 'image/jpeg', 0.92)).arrayBuffer())
        }
        if (pageSize === 'fit') {
          // 96 dpi pixels -> PDF points
          const w = image.width * 0.75
          const h = image.height * 0.75
          doc.addPage([w, h]).drawImage(image, { x: 0, y: 0, width: w, height: h })
        } else {
          const landscape = image.width > image.height
          const [pw, ph] = landscape ? [A4[1], A4[0]] : A4
          const scale = Math.min((pw - 2 * MARGIN) / image.width, (ph - 2 * MARGIN) / image.height, 1)
          const w = image.width * scale
          const h = image.height * scale
          doc.addPage([pw, ph]).drawImage(image, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h })
        }
      }
      setResult(pdfBlob(await doc.save()))
    } catch {
      setError('One of the images could not be read. Remove it and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <BrowserToolShell
      icon={<ImagePlus className="w-9 h-9 text-sg-teal" />}
      title="JPG to PDF"
      subtitle="Turn photos and images into a single PDF document"
      content={<Content />}
    >
      <FileDrop accept="image/jpeg,image/png,image/webp" multiple label="Drag & drop images or click to browse" hint="JPG, PNG or WebP · add as many as you need" onFiles={addFiles} />

      {items.length > 0 && (
        <>
          <div className="bg-white rounded-2xl border border-sg-line shadow-sm divide-y divide-gray-100 mb-6">
            {items.map((item, i) => (
              <div key={item.id} className="flex items-center gap-3 px-4 py-2">
                <span className="text-sm text-gray-400 w-6">{i + 1}.</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.url} alt="" className="w-12 h-12 object-cover rounded" />
                <span className="flex-1 truncate text-gray-800 text-sm">{item.file.name}</span>
                <span className="text-xs text-gray-400">{formatBytes(item.file.size)}</span>
                <button onClick={() => move(i, -1)} disabled={i === 0} className="p-1 text-sg-muted hover:text-sg-teal-dark disabled:opacity-30" aria-label="Move up"><ArrowUp className="w-4 h-4" /></button>
                <button onClick={() => move(i, 1)} disabled={i === items.length - 1} className="p-1 text-sg-muted hover:text-sg-teal-dark disabled:opacity-30" aria-label="Move down"><ArrowDown className="w-4 h-4" /></button>
                <button onClick={() => remove(item.id)} className="p-1 text-sg-muted hover:text-red-600" aria-label="Remove"><X className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-6 mb-6 text-sm text-sg-body">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" checked={pageSize === 'a4'} onChange={() => { setPageSize('a4'); setResult(null) }} /> A4 pages with margins
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" checked={pageSize === 'fit'} onChange={() => { setPageSize('fit'); setResult(null) }} /> Page size = image size
            </label>
          </div>
        </>
      )}

      <ErrorBox message={error} />

      {items.length > 0 && (
        <div className="flex flex-col items-center gap-4 mb-8">
          <PrimaryButton onClick={build} disabled={busy}>
            {busy ? <><Loader2 className="w-5 h-5 animate-spin" /> Creating PDF…</> : <><ImagePlus className="w-5 h-5" /> Create PDF</>}
          </PrimaryButton>
          {result && (
            <button onClick={() => downloadBlob(result, 'images.pdf')} className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition">
              <Download className="w-5 h-5" /> Download PDF ({formatBytes(result.size)})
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
      schemaId="jpg-to-pdf-faq"
      sections={[
        {
          h2: 'Turn images into a PDF',
          content: 'Add your photos or scans, put them in order, and click Create PDF. Each image becomes one page. Choose A4 pages to get a document ready to print or send, or keep each page the exact size of its image.\n\nJPG images are added without being re-compressed, so their quality is kept. Everything runs in your browser: your pictures are never uploaded.',
        },
      ]}
      faqs={[
        { q: 'Which image formats are supported?', a: 'JPG, PNG and WebP. WebP images are converted to JPG inside the PDF.' },
        { q: 'Can I change the order of the pages?', a: 'Yes. Use the arrows next to each image before creating the PDF.' },
        { q: 'Are my images uploaded?', a: 'No. The PDF is created in your browser and your images never leave your device.' },
        { q: 'Is it free?', a: 'Yes, free, without registration and without watermark.' },
      ]}
    />
  )
}
