import type { Metadata } from 'next'

// Search titles and descriptions of every tool page, in one place.
// Titles: about 50 characters max (the root layout adds " - Sugesto").
// Descriptions: 120–160 characters, only what the tool really does.

const BASE = 'https://sugesto.xyz'
export const OG_IMAGE = [{ url: '/og.png', width: 1200, height: 630, alt: 'Sugesto – free email, SEO, PDF and AI tools' }]

export const TOOL_SEO: Record<string, { title: string; description: string }> = {
  'email-checker': {
    title: 'Email Validator – Free Email Verification Tool',
    description: 'Check if an email address is valid: syntax, domain, MX records and disposable providers. Free, 3 checks without an account, results in seconds.',
  },
  'bulk-checker': {
    title: 'Bulk Email Checker – Validate an Email List',
    description: 'Validate a whole list of email addresses at once: paste them or upload a CSV, then export clean results. Included in the Sugesto Pro plan.',
  },
  'mx-lookup': {
    title: 'MX Lookup – Check the Mail Servers of a Domain',
    description: 'Look up the MX records of any domain to see which mail servers receive its email, with their priority. Free, 3 lookups without an account.',
  },
  'list-cleaner': {
    title: 'Email List Cleaner – Remove Duplicates Free',
    description: 'Clean a mailing list: remove duplicates, invalid addresses and empty lines, then copy or download the result. Free, 3 uses without an account.',
  },
  'role-detector': {
    title: 'Role Email Detector – info@, support@ or a Person?',
    description: 'Find out if an email address is a shared role account (info@, sales@, support@) or a personal mailbox. Free, 3 checks without an account.',
  },
  'spf-generator': {
    title: 'SPF Record Generator – Create Your SPF Record',
    description: 'Build a valid SPF record for your domain: add your mail servers, IPs and email services, choose a policy, and copy the TXT record to your DNS.',
  },
  'blacklist-checker': {
    title: 'Blacklist Checker – Is Your Domain or IP Listed?',
    description: 'Check if a domain or IP address is on major spam blacklists (DNSBL) that hurt email delivery. Free, 3 checks without an account.',
  },
  'sitemap-validator': {
    title: 'Sitemap Validator – Check an XML Sitemap',
    description: 'Validate an XML sitemap: format, URLs, size and common errors that stop Google from reading it, with clear fixes. Free, 3 checks without an account.',
  },
  'sitemap-finder': {
    title: 'Sitemap Finder – Find the Sitemaps of a Website',
    description: 'Find every XML sitemap of a website, from robots.txt and common locations, with the number of URLs in each. Free, 3 searches without an account.',
  },
  'content-generator': {
    title: 'AI Content Generator – Product, Social & Email Copy',
    description: 'Write product titles, meta descriptions, social posts and emails with AI, in your tone and language. 3 free tries, then 25 credits per text.',
  },
  'background-remover': {
    title: 'Background Remover – Free Transparent PNG',
    description: 'Remove the background of a photo with AI and download a transparent PNG. Free, no account, no watermark. Runs in your browser: no upload.',
  },
  'image-upscaler': {
    title: 'Image Upscaler – Enlarge Images 4x Free',
    description: 'Enlarge a photo 4 times with high-quality LANCZOS resampling and sharpening. Free, no account and no watermark. Download the large image as PNG.',
  },
  'object-remover': {
    title: 'Object Remover – Erase People & Objects from Photos',
    description: 'Paint over people, text or objects and let AI erase them from your photo. Free, no account, no watermark. Runs in your browser: no upload.',
  },
  'merge-pdf': {
    title: 'Merge PDF – Combine PDF Files Free',
    description: 'Combine several PDF files into one, in the order you choose. Free, no account, no watermark. Your files are merged in your browser, never uploaded.',
  },
  'split-pdf': {
    title: 'Split PDF – Extract Pages from a PDF Free',
    description: 'Extract the pages you need from a PDF, or save every page as its own file. Free, no account, no watermark. Your PDF never leaves your browser.',
  },
  'compress-pdf': {
    title: 'Compress PDF – Reduce PDF File Size Free',
    description: 'Make a PDF smaller to send it by email or upload it to a form. Three compression levels, free, no account. Your PDF never leaves your browser.',
  },
  'pdf-to-jpg': {
    title: 'PDF to JPG – Convert PDF Pages to Images',
    description: 'Turn each page of a PDF into a high-quality JPG image and download them all. Free, no account, no watermark. The conversion runs in your browser.',
  },
  'jpg-to-pdf': {
    title: 'JPG to PDF – Convert Images to a PDF Free',
    description: 'Turn JPG, PNG and WebP images into one PDF. Choose the order and the page size. Free, no account, and your images are never uploaded.',
  },
  'schema-generator': {
    title: 'Schema Markup Generator – Free JSON-LD',
    description: 'Create JSON-LD structured data for Google rich results: FAQ, Local Business, Organization, Product and Article. Free, copy and paste into your page.',
  },
  'email-subject-tester': {
    title: 'Email Subject Line Tester – Score & AI Ideas',
    description: 'Score your email subject line: length, spam words, mobile inbox preview, and 5 better subject lines written by AI. Free, no account needed.',
  },
  'spam-checker': {
    title: 'Email Spam Checker – Will Your Email Go to Spam?',
    description: 'Paste your email and see what could send it to spam: trigger words, capitals, links, images and unsubscribe link. Free, runs in your browser.',
  },
  'qr-generator': {
    title: 'QR Code Generator – Free QR Codes, No Expiry',
    description: 'Create QR codes for links, text, email, phone, Wi-Fi and contacts. Choose the colours and size and download a PNG. Free, no account, codes never expire.',
  },
  'url-shortener': {
    title: 'URL Shortener – Shorten Long Links Free',
    description: 'Turn a long link into a short one that is easy to share in messages, posts and print. Free and fast, no account needed to shorten a link.',
  },
  'translator': {
    title: 'Translator – Arabic, English, French, German & More',
    description: 'Translate text between Arabic, English, French, German, Spanish, Italian, Portuguese, Russian, Chinese, Japanese and more with AI. Free.',
  },
  'text-to-speech': {
    title: 'Text to Speech – Arabic, English, French, German',
    description: 'Turn text into natural speech in Arabic, English, French or German with neural voices, then listen or download the MP3. Free, no account.',
  },
  'voice-to-text': {
    title: 'Voice to Text – Transcribe Audio Online Free',
    description: 'Upload an audio file and get an accurate transcription with AI (Whisper), in many languages. Supports MP3, WAV, OGG and FLAC. Free, no account.',
  },
  'chrome-extensions': {
    title: 'Chrome Extensions by Sugesto',
    description: 'Chrome extensions by Sugesto: AI Comment Generator to write replies with AI, and PricePortal DE to compare German shop prices with Amazon.de.',
  },
}

/** Metadata of a tool page: title, description, canonical URL and social previews. */
export function toolMetadata(slug: string): Metadata {
  const seo = TOOL_SEO[slug]
  const url = `${BASE}/tools/${slug}`
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: url },
    openGraph: { title: `${seo.title} - Sugesto`, description: seo.description, url, type: 'website', siteName: 'Sugesto', images: OG_IMAGE },
    twitter: { card: 'summary_large_image', title: `${seo.title} - Sugesto`, description: seo.description, images: ['/og.png'] },
  }
}
