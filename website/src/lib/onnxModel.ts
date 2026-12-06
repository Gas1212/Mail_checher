// Runs an ONNX model in the browser with ONNX Runtime Web, loaded from a CDN.
// The model file is downloaded once and kept in the Cache API.

const ORT_VERSION = '1.20.1'
const ORT_BASE = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`
const MODEL_CACHE = 'sugesto-models-v1'

/* eslint-disable @typescript-eslint/no-explicit-any */
export type OrtEngine = { ort: any; session: any }

async function fetchModel(url: string, expectedSize: number, onProgress: (pct: number) => void): Promise<Uint8Array> {
  try {
    const cached = await (await caches.open(MODEL_CACHE)).match(url)
    if (cached) return new Uint8Array(await cached.arrayBuffer())
  } catch { /* Cache API unavailable: download normally */ }
  const res = await fetch(url)
  if (!res.ok || !res.body) throw new Error('Model download failed')
  const total = Number(res.headers.get('content-length')) || expectedSize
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
    await (await caches.open(MODEL_CACHE)).put(url, new Response(model.slice()))
  } catch { /* not cached: it will be downloaded again next time */ }
  return model
}

const engines = new Map<string, Promise<OrtEngine>>()

/** Loads ONNX Runtime and the model at `url` once per page; later calls reuse it. */
export function getOnnxEngine(url: string, expectedSize: number, onProgress: (pct: number) => void): Promise<OrtEngine> {
  let p = engines.get(url)
  if (!p) {
    p = (async () => {
      const ort: any = await import(/* webpackIgnore: true */ `${ORT_BASE}ort.min.mjs` as string)
      ort.env.wasm.wasmPaths = ORT_BASE
      ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1
      const model = await fetchModel(url, expectedSize, onProgress)
      const session = await ort.InferenceSession.create(model, { executionProviders: ['wasm'] })
      return { ort, session }
    })()
    p.catch(() => engines.delete(url))
    engines.set(url, p)
  }
  return p
}
/* eslint-enable @typescript-eslint/no-explicit-any */
