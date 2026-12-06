// Shared helpers for the tools that run entirely in the visitor's browser
// (PDF tools, object remover). Files never leave the visitor's device.

const PDFJS_BASE = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/'

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface PdfJsPage {
  getViewport: (opts: { scale: number }) => { width: number; height: number }
  render: (opts: { canvasContext: CanvasRenderingContext2D; viewport: unknown }) => { promise: Promise<void> }
}
export interface PdfJsDocument {
  numPages: number
  getPage: (n: number) => Promise<PdfJsPage>
  destroy: () => Promise<void>
}

let pdfjsPromise: Promise<any> | null = null

function loadPdfJs(): Promise<any> {
  if (!pdfjsPromise) {
    pdfjsPromise = import(
      /* webpackIgnore: true */ 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs' as string
    ).then((mod: any) => {
      mod.GlobalWorkerOptions.workerSrc = `${PDFJS_BASE}pdf.worker.min.mjs`
      return mod
    })
    pdfjsPromise.catch(() => {
      pdfjsPromise = null
    })
  }
  return pdfjsPromise
}

/** Opens a PDF for rendering pages to images. */
export async function openPdfForRendering(file: File): Promise<PdfJsDocument> {
  const pdfjs = await loadPdfJs()
  const data = new Uint8Array(await file.arrayBuffer())
  try {
    return await pdfjs.getDocument({ data }).promise
  } catch (e: any) {
    if (e?.name === 'PasswordException') throw new Error('This PDF is password-protected. Remove the password first.')
    throw new Error('This file could not be read as a PDF.')
  }
}

/** Renders one page (1-based) to a canvas. scale 1 = 72 dpi. */
export async function renderPage(pdf: PdfJsDocument, pageNumber: number, scale: number) {
  const page = await pdf.getPage(pageNumber)
  const viewport = page.getViewport({ scale })
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.floor(viewport.width))
  canvas.height = Math.max(1, Math.floor(viewport.height))
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  await page.render({ canvasContext: ctx, viewport }).promise
  const base = page.getViewport({ scale: 1 })
  return { canvas, widthPt: base.width, heightPt: base.height }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Loads a PDF with pdf-lib, with clear messages for the usual failures. */
export async function loadPdfDocument(file: File) {
  const { PDFDocument } = await import('pdf-lib')
  const bytes = await file.arrayBuffer()
  try {
    return await PDFDocument.load(bytes)
  } catch (e) {
    const msg = e instanceof Error ? e.message : ''
    if (/encrypt/i.test(msg)) throw new Error(`"${file.name}" is password-protected. Remove the password first.`)
    throw new Error(`"${file.name}" could not be read as a PDF.`)
  }
}

export function canvasToBlob(canvas: HTMLCanvasElement, type = 'image/jpeg', quality = 0.9): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Image export failed'))), type, quality)
  })
}

export function pdfBlob(bytes: Uint8Array): Blob {
  return new Blob([bytes as BlobPart], { type: 'application/pdf' })
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}

export function baseName(name: string): string {
  return name.replace(/\.[^.]+$/, '') || 'file'
}

/** "1-3, 5" -> [0,1,2,4] (0-based, in the order given). Throws on invalid input. */
export function parsePageRanges(input: string, pageCount: number): number[] {
  const out: number[] = []
  const parts = input.split(',').map((p) => p.trim()).filter(Boolean)
  if (!parts.length) throw new Error('Enter the pages to extract, for example 1-3, 5.')
  for (const part of parts) {
    const m = part.match(/^(\d+)\s*(?:-\s*(\d+))?$/)
    if (!m) throw new Error(`"${part}" is not a valid page or range.`)
    const start = parseInt(m[1], 10)
    const end = m[2] ? parseInt(m[2], 10) : start
    if (start < 1 || end < 1 || start > pageCount || end > pageCount) {
      throw new Error(`Page numbers must be between 1 and ${pageCount}.`)
    }
    const step = start <= end ? 1 : -1
    for (let p = start; p !== end + step; p += step) out.push(p - 1)
  }
  return out
}
