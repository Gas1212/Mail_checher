'use client'

import { useState } from 'react'
import { Download, Loader2, Scissors, ImagePlus } from 'lucide-react'
import ToolContent from '@/components/tools/ToolContent'
import BrowserToolShell, { FileDrop, ErrorBox, PrimaryButton } from '@/components/tools/BrowserToolShell'
import { downloadBlob, canvasToBlob, baseName } from '@/lib/browserTools'
import { getOnnxEngine } from '@/lib/onnxModel'

// ormbg segmentation model (Apache-2.0, based on DIS / IS-Net), 8-bit version, run with ONNX Runtime Web.
// Input: 1×3×1024×1024 RGB scaled to 0–1. Output "alphas": 1×1×1024×1024 mask in 0–1.
const MODEL_URL = 'https://huggingface.co/onnx-community/ormbg-ONNX/resolve/main/onnx/model_quantized.onnx'
const MODEL_SIZE = 44315205
const SIDE = 1024
const MAX_SIDE = 4096
const MAX_FILE_MB = 20

const CHECKER = {
  backgroundImage:
    'linear-gradient(45deg, #e0e0e0 25%, transparent 25%), linear-gradient(-45deg, #e0e0e0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e0e0e0 75%), linear-gradient(-45deg, transparent 75%, #e0e0e0 75%)',
  backgroundSize: '20px 20px',
  backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0',
}

/** Removes the background of `bmp` and returns a transparent PNG canvas at the image's size. */
async function cutOut(bmp: ImageBitmap, onStatus: (s: string) => void): Promise<HTMLCanvasElement> {
  const { ort, session } = await getOnnxEngine(MODEL_URL, MODEL_SIZE, (pct) =>
    onStatus(`Downloading the AI model (first time only)… ${pct}%`)
  )
  onStatus('Removing the background…')

  // Model input: the image stretched to 1024×1024, channels first, values 0–1.
  const small = document.createElement('canvas')
  small.width = small.height = SIDE
  const sctx = small.getContext('2d', { willReadFrequently: true })!
  sctx.drawImage(bmp, 0, 0, SIDE, SIDE)
  const px = sctx.getImageData(0, 0, SIDE, SIDE).data
  const plane = SIDE * SIDE
  const input = new Float32Array(3 * plane)
  for (let i = 0; i < plane; i++) {
    input[i] = px[i * 4] / 255
    input[plane + i] = px[i * 4 + 1] / 255
    input[2 * plane + i] = px[i * 4 + 2] / 255
  }
  // Let the status message paint before the long synchronous-looking run.
  await new Promise((r) => setTimeout(r, 30))
  const out = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, SIDE, SIDE]) })
  const alphas: Float32Array = out[session.outputNames[0]].data

  // Mask as an image, then scaled up to the original size.
  const maskData = sctx.createImageData(SIDE, SIDE)
  for (let i = 0; i < plane; i++) {
    maskData.data[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, alphas[i])) * 255)
  }
  sctx.clearRect(0, 0, SIDE, SIDE)
  sctx.putImageData(maskData, 0, 0)

  const result = document.createElement('canvas')
  result.width = bmp.width
  result.height = bmp.height
  const rctx = result.getContext('2d')!
  rctx.drawImage(bmp, 0, 0)
  rctx.globalCompositeOperation = 'destination-in'
  rctx.imageSmoothingQuality = 'high'
  rctx.drawImage(small, 0, 0, bmp.width, bmp.height)
  rctx.globalCompositeOperation = 'source-over'
  return result
}

export default function BackgroundRemoverPage() {
  const [fileName, setFileName] = useState('')
  const [bitmap, setBitmap] = useState<ImageBitmap | null>(null)
  const [preview, setPreview] = useState('')
  const [result, setResult] = useState<{ url: string; blob: Blob } | null>(null)
  const [resized, setResized] = useState(false)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  const reset = () => {
    if (preview) URL.revokeObjectURL(preview)
    if (result) URL.revokeObjectURL(result.url)
    bitmap?.close()
    setBitmap(null)
    setPreview('')
    setResult(null)
    setFileName('')
    setError('')
  }

  const loadImage = async (files: File[]) => {
    const f = files[0]
    setError('')
    if (!f.type.startsWith('image/')) { setError('Please choose an image file (JPG, PNG or WebP).'); return }
    if (f.size > MAX_FILE_MB * 1024 * 1024) { setError(`Image too large. Maximum ${MAX_FILE_MB} MB.`); return }
    try {
      const full = await createImageBitmap(f)
      const scale = Math.min(1, MAX_SIDE / Math.max(full.width, full.height))
      const bmp = scale < 1
        ? await createImageBitmap(full, { resizeWidth: Math.round(full.width * scale), resizeHeight: Math.round(full.height * scale), resizeQuality: 'high' })
        : full
      if (bmp !== full) full.close()
      reset()
      setBitmap(bmp)
      setResized(scale < 1)
      setPreview(URL.createObjectURL(f))
      setFileName(f.name)
    } catch {
      setError('This image could not be opened. Try another file.')
    }
  }

  const remove = async () => {
    if (!bitmap) return
    setBusy(true)
    setError('')
    setStatus('Starting…')
    try {
      const canvas = await cutOut(bitmap, setStatus)
      const blob = await canvasToBlob(canvas, 'image/png')
      if (result) URL.revokeObjectURL(result.url)
      setResult({ blob, url: URL.createObjectURL(blob) })
    } catch (e) {
      console.error('Background removal error:', e)
      setError('Background removal failed. Check your connection and try again, or try another image.')
    } finally {
      setBusy(false)
      setStatus('')
    }
  }

  return (
    <BrowserToolShell
      icon={<Scissors />}
      title="Background Remover"
      subtitle="Remove the background of a photo and get a transparent PNG. Runs in your browser: your photo is never uploaded."
      content={<Content />}
    >
      {!fileName && (
        <FileDrop accept="image/jpeg,image/png,image/webp" label="Drag & drop a photo or click to browse" hint={`JPG, PNG or WebP · max ${MAX_FILE_MB} MB`} onFiles={loadImage} />
      )}

      <ErrorBox message={error} />

      {fileName && (
        <>
          <div className="mb-6 flex flex-col items-center gap-2">
            <PrimaryButton onClick={remove} disabled={busy}>
              {busy ? <><Loader2 className="h-5 w-5 animate-spin" /> {status || 'Working…'}</> : <><Scissors className="h-5 w-5" /> Remove background</>}
            </PrimaryButton>
            {busy && <p className="text-center text-sm text-sg-muted">This can take up to a minute on slower devices. Keep this tab open.</p>}
            {resized && !busy && <p className="text-xs text-sg-muted">Large image reduced to {MAX_SIDE} pixels for processing.</p>}
          </div>

          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <figure className="overflow-hidden rounded-mod border border-sg-line bg-white">
              <figcaption className="flex min-h-[48px] items-center justify-between border-b border-sg-line px-4 text-sm font-semibold text-sg-muted">
                <span className="truncate">Original · {fileName}</span>
                <button onClick={reset} disabled={busy} className="ml-3 inline-flex flex-none items-center gap-1 text-sm font-medium text-sg-teal hover:text-sg-teal-dark disabled:opacity-40">
                  <ImagePlus className="h-4 w-4" aria-hidden="true" /> New image
                </button>
              </figcaption>
              <div className="flex min-h-[250px] items-center justify-center bg-sg-soft p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Original" className="max-h-80 max-w-full rounded object-contain" />
              </div>
            </figure>

            <figure className="overflow-hidden rounded-mod border border-sg-line bg-white">
              <figcaption className="flex min-h-[48px] items-center justify-between border-b border-sg-line px-4 text-sm font-semibold text-sg-muted">
                Background removed
                {result && (
                  <button
                    onClick={() => downloadBlob(result.blob, `${baseName(fileName)}-no-bg.png`)}
                    className="inline-flex items-center gap-1 text-sm font-medium text-sg-teal hover:text-sg-teal-dark"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" /> Download PNG
                  </button>
                )}
              </figcaption>
              <div className="flex min-h-[250px] items-center justify-center p-4" style={result ? CHECKER : undefined}>
                {result ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={result.url} alt="Background removed" className="max-h-80 max-w-full rounded object-contain" />
                ) : (
                  <p className="text-sm text-sg-muted">{busy ? status : 'The result appears here.'}</p>
                )}
              </div>
            </figure>
          </div>
        </>
      )}
    </BrowserToolShell>
  )
}

function Content() {
  return (
    <ToolContent
      schemaId="bgremover-faq"
      sections={[
        {
          h2: 'How AI background removal works',
          content: "The Background Remover uses an open-source segmentation model (ormbg, Apache 2.0 licence, based on the IS-Net research on dichotomous image segmentation). The model looks at your whole photo and decides, pixel by pixel, what belongs to the main subject and what belongs to the background.\n\nThe result is a soft mask: a greyscale map where white is the subject and black is the background, with smooth values on the edges. The mask is applied to your original photo to produce a PNG with a transparent background, at the original resolution.\n\nEverything runs in your browser with ONNX Runtime Web. The first use downloads the model (about 44 MB), which your browser then keeps for later visits.",
        },
        {
          h2: 'Best practices for background removal',
          content: 'Results are best when the subject is clearly separated from the background: good light, a subject that is not cut by the edge of the frame, and enough contrast between subject and background. Photos of people, animals and products usually work well.\n\nImages where the subject and the background have similar colours, very busy scenes with many objects, or transparent objects such as glass are harder. After removal, zoom in on the edges of your PNG, especially around hair, before using it in a professional design.',
        },
        {
          h2: 'Output format and usage',
          content: 'The result is a PNG file with an alpha channel. PNG is the right format for transparency: JPEG cannot store transparent areas and would fill them with white.\n\nYou can place the transparent PNG on any background in Canva, Figma, Photoshop, GIMP, PowerPoint or Keynote, use it on a website, or add it to an online shop listing.',
        },
      ]}
      faqs={[
        {
          q: 'Does background removal happen on my device or on a server?',
          a: 'On your device. The AI model runs in your browser, and your photo is never uploaded to a server. The first use downloads the model (about 44 MB); your browser keeps it, so later uses start faster.',
        },
        {
          q: 'What image formats are supported?',
          a: 'JPG, PNG and WebP images up to 20 MB. Very large images are reduced to 4,096 pixels on the longest side. The result is always a transparent PNG.',
        },
        {
          q: 'Why does it take longer the first time?',
          a: 'The first time, your browser downloads the AI model (about 44 MB). After that, only the processing remains. It usually takes a few seconds to a minute, depending on your device.',
        },
        {
          q: 'What types of images work best?',
          a: 'Portraits, people, animals and products with a clear subject. Images where the subject blends into the background, or with many overlapping objects, may give less precise edges.',
        },
        {
          q: 'Is it free? Can I use the result commercially?',
          a: 'Yes. The tool is free, needs no account and adds no watermark. Removing the background does not change the rights to your image: you can use the result in the same way you can use the original photo.',
        },
      ]}
    />
  )
}
