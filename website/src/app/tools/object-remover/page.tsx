'use client'

import { useRef, useState } from 'react'
import { Eraser, Loader2, Download, Undo2, Trash2, ImagePlus } from 'lucide-react'
import ToolContent from '@/components/tools/ToolContent'
import BrowserToolShell, { FileDrop, ErrorBox, PrimaryButton } from '@/components/tools/BrowserToolShell'
import { downloadBlob, canvasToBlob, baseName } from '@/lib/browserTools'

// MI-GAN inpainting model (Picsart AI Research, MIT licence), run with ONNX Runtime Web
const ORT_BASE = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/'
const MODEL_URL = 'https://huggingface.co/andraniksargsyan/migan/resolve/main/migan_pipeline_v2.onnx'
const MODEL_SIZE = 28079181
const MODEL_CACHE = 'sugesto-models-v1'
const MAX_SIDE = 2048
const MAX_FILE_MB = 20

/* eslint-disable @typescript-eslint/no-explicit-any */
let enginePromise: Promise<{ ort: any; session: any }> | null = null

async function fetchModel(onProgress: (pct: number) => void): Promise<Uint8Array> {
  try {
    const cached = await (await caches.open(MODEL_CACHE)).match(MODEL_URL)
    if (cached) return new Uint8Array(await cached.arrayBuffer())
  } catch { /* Cache API unavailable: download normally */ }
  const res = await fetch(MODEL_URL)
  if (!res.ok || !res.body) throw new Error('Model download failed')
  const total = Number(res.headers.get('content-length')) || MODEL_SIZE
  const reader = res.body.getReader()
  const chunks: Uint8Array[] = []
  let received = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    received += value.length
    onProgress(Math.min(99, Math.round((received / total) * 100)))
  }
  const model = new Uint8Array(received)
  let offset = 0
  for (const c of chunks) { model.set(c, offset); offset += c.length }
  try {
    await (await caches.open(MODEL_CACHE)).put(MODEL_URL, new Response(model.slice()))
  } catch { /* not cached: it will be downloaded again next time */ }
  return model
}

function getEngine(onProgress: (pct: number) => void) {
  if (!enginePromise) {
    enginePromise = (async () => {
      const ort: any = await import(
        /* webpackIgnore: true */ 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/ort.min.mjs' as string
      )
      ort.env.wasm.wasmPaths = ORT_BASE
      ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1
      const model = await fetchModel(onProgress)
      const session = await ort.InferenceSession.create(model, { executionProviders: ['wasm'] })
      return { ort, session }
    })()
    enginePromise.catch(() => { enginePromise = null })
  }
  return enginePromise
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export default function ObjectRemoverPage() {
  const baseRef = useRef<HTMLCanvasElement>(null)
  const maskRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)

  const [fileName, setFileName] = useState('')
  const [resized, setResized] = useState(false)
  const [brush, setBrush] = useState(30)
  const [hasMask, setHasMask] = useState(false)
  const [history, setHistory] = useState<ImageData[]>([])
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  const clearMask = () => {
    const m = maskRef.current
    if (m) m.getContext('2d')!.clearRect(0, 0, m.width, m.height)
    setHasMask(false)
  }

  const loadImage = async (files: File[]) => {
    const f = files[0]
    setError('')
    if (!f.type.startsWith('image/')) { setError('Please choose an image file (JPG, PNG or WebP).'); return }
    if (f.size > MAX_FILE_MB * 1024 * 1024) { setError(`Image too large. Maximum ${MAX_FILE_MB} MB.`); return }
    try {
      const bmp = await createImageBitmap(f)
      const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height))
      const w = Math.round(bmp.width * scale)
      const h = Math.round(bmp.height * scale)
      const base = baseRef.current!
      const mask = maskRef.current!
      base.width = mask.width = w
      base.height = mask.height = h
      base.getContext('2d')!.drawImage(bmp, 0, 0, w, h)
      bmp.close()
      clearMask()
      setHistory([])
      setResized(scale < 1)
      setFileName(f.name)
    } catch {
      setError('This image could not be opened. Try another file.')
    }
  }

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = e.currentTarget
    const r = c.getBoundingClientRect()
    return { x: ((e.clientX - r.left) * c.width) / r.width, y: ((e.clientY - r.top) * c.height) / r.height }
  }

  const strokeTo = (c: HTMLCanvasElement, from: { x: number; y: number }, to: { x: number; y: number }) => {
    const ctx = c.getContext('2d')!
    const ratio = c.width / c.getBoundingClientRect().width
    ctx.strokeStyle = '#ff2d55'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = brush * ratio
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x, to.y)
    ctx.stroke()
  }

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (busy) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drawing.current = true
    const p = point(e)
    last.current = p
    strokeTo(e.currentTarget, p, { x: p.x + 0.01, y: p.y })
  }

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !last.current) return
    const p = point(e)
    strokeTo(e.currentTarget, last.current, p)
    last.current = p
  }

  const onUp = () => {
    if (drawing.current) setHasMask(true)
    drawing.current = false
    last.current = null
  }

  const erase = async () => {
    const base = baseRef.current!
    const mask = maskRef.current!
    setBusy(true)
    setError('')
    try {
      setStatus('Loading the AI model…')
      const { ort, session } = await getEngine((pct) => setStatus(`Downloading the AI model (first time only)… ${pct}%`))
      setStatus('Erasing…')
      await new Promise((r) => setTimeout(r, 30))
      const w = base.width
      const h = base.height
      const n = w * h
      const bctx = base.getContext('2d')!
      const before = bctx.getImageData(0, 0, w, h)
      const px = before.data
      const mk = mask.getContext('2d')!.getImageData(0, 0, w, h).data
      const image = new Uint8Array(3 * n)
      const holes = new Uint8Array(n)
      for (let i = 0; i < n; i++) {
        image[i] = px[i * 4]
        image[n + i] = px[i * 4 + 1]
        image[2 * n + i] = px[i * 4 + 2]
        holes[i] = mk[i * 4 + 3] > 0 ? 0 : 255 // 0 = area to rebuild, 255 = keep
      }
      const [imageName, maskName] = session.inputNames
      const output = await session.run({
        [imageName]: new ort.Tensor('uint8', image, [1, 3, h, w]),
        [maskName]: new ort.Tensor('uint8', holes, [1, 1, h, w]),
      })
      const res = output[session.outputNames[0]].data as Uint8Array
      const after = new ImageData(w, h)
      const d = after.data
      for (let i = 0; i < n; i++) {
        d[i * 4] = res[i]
        d[i * 4 + 1] = res[n + i]
        d[i * 4 + 2] = res[2 * n + i]
        d[i * 4 + 3] = px[i * 4 + 3]
      }
      bctx.putImageData(after, 0, 0)
      setHistory((prev) => [...prev.slice(-9), before])
      clearMask()
    } catch (e) {
      console.error('Object removal error:', e)
      setError('Erasing failed. Check your internet connection (the AI model must be downloaded once) and try again.')
    } finally {
      setBusy(false)
      setStatus('')
    }
  }

  const undo = () => {
    const prev = history[history.length - 1]
    if (!prev) return
    baseRef.current!.getContext('2d')!.putImageData(prev, 0, 0)
    setHistory((h) => h.slice(0, -1))
    clearMask()
  }

  const download = async () => {
    const blob = await canvasToBlob(baseRef.current!, 'image/png')
    downloadBlob(blob, `${baseName(fileName)}-edited.png`)
  }

  return (
    <BrowserToolShell
      icon={<Eraser className="w-9 h-9 text-sg-teal" />}
      title="Object Remover"
      subtitle="Paint over people, text or objects and let AI erase them from your photo"
      content={<Content />}
    >
      {!fileName && (
        <FileDrop accept="image/jpeg,image/png,image/webp" label="Drag & drop a photo or click to browse" hint={`JPG, PNG or WebP · max ${MAX_FILE_MB} MB`} onFiles={loadImage} />
      )}

      <ErrorBox message={error} />

      <div className={fileName ? '' : 'hidden'}>
        <div className="bg-white rounded-2xl border border-sg-line shadow-sm p-4 mb-4">
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <label className="flex items-center gap-2 text-sm text-sg-body">
              Brush size
              <input type="range" min={5} max={100} value={brush} onChange={(e) => setBrush(Number(e.target.value))} />
              <span className="w-8 text-sg-muted">{brush}</span>
            </label>
            <div className="flex flex-wrap gap-2 ml-auto">
              <button onClick={clearMask} disabled={!hasMask || busy} className="inline-flex items-center gap-1 px-3 py-2 text-sm rounded-lg border border-sg-line hover:bg-sg-soft disabled:opacity-40"><Trash2 className="w-4 h-4" /> Clear</button>
              <button onClick={undo} disabled={!history.length || busy} className="inline-flex items-center gap-1 px-3 py-2 text-sm rounded-lg border border-sg-line hover:bg-sg-soft disabled:opacity-40"><Undo2 className="w-4 h-4" /> Undo</button>
              <button onClick={download} disabled={busy} className="inline-flex items-center gap-1 px-3 py-2 text-sm rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40"><Download className="w-4 h-4" /> Download PNG</button>
              <button onClick={() => { setFileName(''); setHistory([]); clearMask() }} disabled={busy} className="inline-flex items-center gap-1 px-3 py-2 text-sm rounded-lg border border-sg-line hover:bg-sg-soft disabled:opacity-40"><ImagePlus className="w-4 h-4" /> New image</button>
            </div>
          </div>
          <div className="flex justify-center bg-sg-soft rounded-xl p-2">
            <div className="relative inline-block max-w-full">
              <canvas ref={baseRef} className="block max-w-full max-h-[70vh]" />
              <canvas
                ref={maskRef}
                className="absolute inset-0 w-full h-full opacity-50 cursor-crosshair"
                style={{ touchAction: 'none' }}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
              />
            </div>
          </div>
          {resized && <p className="text-xs text-gray-400 mt-2 text-center">Large image reduced to {MAX_SIDE} pixels for processing.</p>}
        </div>

        <div className="flex flex-col items-center gap-2 mb-8">
          <PrimaryButton onClick={erase} disabled={!hasMask || busy}>
            {busy ? <><Loader2 className="w-5 h-5 animate-spin" /> {status || 'Working…'}</> : <><Eraser className="w-5 h-5" /> Erase selection</>}
          </PrimaryButton>
          {!hasMask && !busy && <p className="text-sm text-sg-muted">Paint over what you want to remove, then click Erase.</p>}
        </div>
      </div>
    </BrowserToolShell>
  )
}

function Content() {
  return (
    <ToolContent
      schemaId="object-remover-faq"
      sections={[
        {
          h2: 'Remove unwanted objects from photos',
          content: 'Open a photo, paint over the person, object, text or blemish you want to remove, and click Erase. An AI model fills the area with a background that matches the rest of the picture. You can repeat the operation as many times as you need, and undo the last steps.\n\nFor the best result, cover the whole object with a little margin around it, and remove large objects in several small steps.',
        },
        {
          h2: 'Private and free',
          content: 'The AI runs directly in your browser. Your photo is never uploaded to a server, which keeps your pictures private. The first use downloads the AI model (about 28 MB); after that it is kept by your browser and starts much faster.\n\nThe tool is free, needs no account and adds no watermark. Please only edit photos you own or have the right to modify.',
        },
      ]}
      faqs={[
        { q: 'What can I remove from a photo?', a: 'People in the background, power lines, text, logos on your own images, stains, blemishes and small objects. Results are best when the background around the object is fairly simple, like sky, grass, walls or sand.' },
        { q: 'Why is the first use slower?', a: 'The AI model (about 28 MB) is downloaded the first time. Your browser keeps it, so the next uses start almost immediately.' },
        { q: 'Is my photo uploaded?', a: 'No. Everything happens in your browser and the photo never leaves your device.' },
        { q: 'Does it work on a phone?', a: 'Yes. Paint with your finger on the photo. On older phones the erasing step can take a few seconds longer.' },
      ]}
    />
  )
}
