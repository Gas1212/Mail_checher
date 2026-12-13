// Renders blog cover pages to WebP for sugesto.xyz.
//   node render.mjs <slug>    -> src/<slug>.html  =>  ../../website/public/covers/<slug>.webp
//   node render.mjs --all     -> every src/*.html
// Each cover is a 1600x900 HTML/CSS illustration using src/base.css (Sugesto "Workbench" style).
// Uses the local Chrome (or Edge) in headless mode; no external service.
import fs from 'fs'
import path from 'path'
import { fileURLToPath, pathToFileURL } from 'url'
import puppeteer from 'puppeteer-core'
import sharp from 'sharp'

const here = path.dirname(fileURLToPath(import.meta.url))
const SRC = path.join(here, 'src')
const OUT = path.resolve(here, '../../website/public/covers')
const PREVIEW = path.join(here, 'preview') // PNG copies for checking, not deployed
const BROWSERS = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
]
const MAX_BYTES = 200 * 1024

const arg = process.argv[2]
if (!arg) {
  console.error('Usage: node render.mjs <slug> | --all')
  process.exit(1)
}
const slugs = arg === '--all'
  ? fs.readdirSync(SRC).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5))
  : [arg]

const executablePath = BROWSERS.find((p) => fs.existsSync(p))
if (!executablePath) throw new Error('Chrome or Edge not found')

fs.mkdirSync(OUT, { recursive: true })
fs.mkdirSync(PREVIEW, { recursive: true })

const browser = await puppeteer.launch({ executablePath, headless: true })
try {
  const page = await browser.newPage()
  await page.setViewport({ width: 1600, height: 900, deviceScaleFactor: 1 })
  for (const slug of slugs) {
    const file = path.join(SRC, `${slug}.html`)
    if (!fs.existsSync(file)) throw new Error(`Missing ${file}`)
    await page.goto(pathToFileURL(file).href, { waitUntil: 'load' })
    const png = await page.screenshot({ type: 'png' })
    fs.writeFileSync(path.join(PREVIEW, `${slug}.png`), png)

    // Lower the quality until the file fits the 200 KB budget.
    let quality = 86
    let webp = await sharp(png).webp({ quality }).toBuffer()
    while (webp.length > MAX_BYTES && quality > 50) {
      quality -= 8
      webp = await sharp(png).webp({ quality }).toBuffer()
    }
    const out = path.join(OUT, `${slug}.webp`)
    fs.writeFileSync(out, webp)
    console.log(`${slug}.webp  ${(webp.length / 1024).toFixed(0)} KB  (quality ${quality})`)
  }
} finally {
  await browser.close()
}
