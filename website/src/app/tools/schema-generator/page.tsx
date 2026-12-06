'use client'

import { useMemo, useState } from 'react'
import { Code2, Plus, X, Copy, Check, ExternalLink } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ToolContent from '@/components/tools/ToolContent'
import ToolHero from '@/components/tools/ToolHero'

type Kind = 'faq' | 'localBusiness' | 'organization' | 'product' | 'article'
type Values = Record<string, string>
interface Field { key: string; label: string; placeholder?: string; type?: 'textarea' | 'select'; options?: string[] }

const KINDS: { id: Kind; label: string; hint: string }[] = [
  { id: 'faq', label: 'FAQ', hint: 'Questions & answers shown under your result' },
  { id: 'localBusiness', label: 'Local Business', hint: 'Address, hours and phone for shops and services' },
  { id: 'organization', label: 'Organization', hint: 'Logo, website and social profiles of a company' },
  { id: 'product', label: 'Product', hint: 'Price, availability and rating stars' },
  { id: 'article', label: 'Article', hint: 'Blog posts and news articles' },
]

const FIELDS: Record<Exclude<Kind, 'faq'>, Field[]> = {
  localBusiness: [
    { key: 'type', label: 'Business type', type: 'select', options: ['LocalBusiness', 'Restaurant', 'Store', 'Dentist', 'MedicalClinic', 'BeautySalon', 'HairSalon', 'AutoRepair', 'Hotel', 'RealEstateAgent', 'LegalService', 'ProfessionalService'] },
    { key: 'name', label: 'Business name', placeholder: 'Café du Port' },
    { key: 'url', label: 'Website', placeholder: 'https://example.com' },
    { key: 'telephone', label: 'Phone', placeholder: '+216 71 000 000' },
    { key: 'image', label: 'Photo URL', placeholder: 'https://example.com/shop.jpg' },
    { key: 'street', label: 'Street address', placeholder: '12 Avenue Habib Bourguiba' },
    { key: 'city', label: 'City', placeholder: 'Ariana' },
    { key: 'postalCode', label: 'Postal code', placeholder: '2080' },
    { key: 'country', label: 'Country code', placeholder: 'TN' },
    { key: 'hours', label: 'Opening hours', placeholder: 'Mo-Fr 09:00-18:00, Sa 09:00-13:00' },
    { key: 'priceRange', label: 'Price range', placeholder: '$$' },
    { key: 'ratingValue', label: 'Average rating (optional)', placeholder: '4.7' },
    { key: 'reviewCount', label: 'Number of reviews (optional)', placeholder: '128' },
  ],
  organization: [
    { key: 'name', label: 'Company name', placeholder: 'Sugesto' },
    { key: 'url', label: 'Website', placeholder: 'https://example.com' },
    { key: 'logo', label: 'Logo URL', placeholder: 'https://example.com/logo.png' },
    { key: 'description', label: 'Description', type: 'textarea', placeholder: 'What the company does' },
    { key: 'email', label: 'Contact email', placeholder: 'contact@example.com' },
    { key: 'telephone', label: 'Phone', placeholder: '+216 71 000 000' },
    { key: 'sameAs', label: 'Social profiles (one per line)', type: 'textarea', placeholder: 'https://www.linkedin.com/company/...\nhttps://x.com/...' },
  ],
  product: [
    { key: 'name', label: 'Product name', placeholder: 'Running shoes X200' },
    { key: 'image', label: 'Image URL', placeholder: 'https://example.com/product.jpg' },
    { key: 'description', label: 'Description', type: 'textarea', placeholder: 'Short product description' },
    { key: 'brand', label: 'Brand', placeholder: 'Acme' },
    { key: 'sku', label: 'SKU (optional)', placeholder: 'X200-42' },
    { key: 'price', label: 'Price', placeholder: '79.90' },
    { key: 'currency', label: 'Currency', placeholder: 'USD' },
    { key: 'availability', label: 'Availability', type: 'select', options: ['InStock', 'OutOfStock', 'PreOrder', 'LimitedAvailability'] },
    { key: 'url', label: 'Product page URL', placeholder: 'https://example.com/x200' },
    { key: 'ratingValue', label: 'Average rating (optional)', placeholder: '4.5' },
    { key: 'reviewCount', label: 'Number of reviews (optional)', placeholder: '57' },
  ],
  article: [
    { key: 'type', label: 'Article type', type: 'select', options: ['BlogPosting', 'Article', 'NewsArticle'] },
    { key: 'headline', label: 'Title', placeholder: 'How to keep your emails out of spam' },
    { key: 'description', label: 'Summary', type: 'textarea', placeholder: 'One or two sentences' },
    { key: 'image', label: 'Image URL', placeholder: 'https://example.com/cover.jpg' },
    { key: 'author', label: 'Author name', placeholder: 'Jane Doe' },
    { key: 'publisher', label: 'Publisher (site name)', placeholder: 'My Blog' },
    { key: 'publisherLogo', label: 'Publisher logo URL', placeholder: 'https://example.com/logo.png' },
    { key: 'datePublished', label: 'Published on', placeholder: '2026-12-05' },
    { key: 'dateModified', label: 'Updated on (optional)', placeholder: '2026-12-05' },
    { key: 'url', label: 'Article URL', placeholder: 'https://example.com/blog/post' },
  ],
}

function clean(obj: unknown): unknown {
  if (Array.isArray(obj)) {
    const arr = obj.map(clean).filter((v) => v !== undefined)
    return arr.length ? arr : undefined
  }
  if (obj && typeof obj === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(obj)) {
      const c = clean(v)
      if (c !== undefined) out[k] = c
    }
    const keys = Object.keys(out).filter((k) => k !== '@type')
    return keys.length ? out : undefined
  }
  if (typeof obj === 'string') return obj.trim() || undefined
  return obj
}

function rating(v: Values) {
  if (!v.ratingValue || !v.reviewCount) return undefined
  return { '@type': 'AggregateRating', ratingValue: v.ratingValue, reviewCount: v.reviewCount }
}

function build(kind: Kind, v: Values, faqs: { q: string; a: string }[]) {
  const base = { '@context': 'https://schema.org' }
  switch (kind) {
    case 'faq':
      return { ...base, '@type': 'FAQPage', mainEntity: faqs.filter((f) => f.q.trim() && f.a.trim()).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }
    case 'localBusiness':
      return {
        ...base, '@type': v.type || 'LocalBusiness', name: v.name, url: v.url, telephone: v.telephone, image: v.image, priceRange: v.priceRange,
        address: { '@type': 'PostalAddress', streetAddress: v.street, addressLocality: v.city, postalCode: v.postalCode, addressCountry: v.country },
        openingHours: v.hours ? v.hours.split(',').map((h) => h.trim()) : undefined,
        aggregateRating: rating(v),
      }
    case 'organization':
      return {
        ...base, '@type': 'Organization', name: v.name, url: v.url, logo: v.logo, description: v.description, email: v.email, telephone: v.telephone,
        sameAs: v.sameAs ? v.sameAs.split('\n').map((s) => s.trim()) : undefined,
      }
    case 'product':
      return {
        ...base, '@type': 'Product', name: v.name, image: v.image, description: v.description, sku: v.sku,
        brand: v.brand ? { '@type': 'Brand', name: v.brand } : undefined,
        offers: v.price ? { '@type': 'Offer', price: v.price, priceCurrency: v.currency || 'USD', availability: `https://schema.org/${v.availability || 'InStock'}`, url: v.url } : undefined,
        aggregateRating: rating(v),
      }
    case 'article':
      return {
        ...base, '@type': v.type || 'BlogPosting', headline: v.headline, description: v.description, image: v.image,
        author: v.author ? { '@type': 'Person', name: v.author } : undefined,
        publisher: v.publisher ? { '@type': 'Organization', name: v.publisher, logo: v.publisherLogo ? { '@type': 'ImageObject', url: v.publisherLogo } : undefined } : undefined,
        datePublished: v.datePublished, dateModified: v.dateModified || v.datePublished,
        mainEntityOfPage: v.url ? { '@type': 'WebPage', '@id': v.url } : undefined,
      }
  }
}

export default function SchemaGeneratorPage() {
  const [kind, setKind] = useState<Kind>('faq')
  const [values, setValues] = useState<Record<Kind, Values>>({ faq: {}, localBusiness: {}, organization: {}, product: {}, article: {} })
  const [faqs, setFaqs] = useState([{ q: '', a: '' }, { q: '', a: '' }])
  const [copied, setCopied] = useState(false)

  const v = values[kind]
  const set = (key: string, value: string) => setValues((prev) => ({ ...prev, [kind]: { ...prev[kind], [key]: value } }))

  const code = useMemo(() => {
    const data = clean(build(kind, v, faqs)) || {}
    return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>`
  }, [kind, v, faqs])

  const copy = () => {
    navigator.clipboard?.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="min-h-screen bg-sg-bg">
      <Navbar />
      <main className="pt-20 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <ToolHero bare icon={<Code2 />} title="Schema Markup Generator" subtitle={<>Create JSON-LD structured data for rich results in Google: FAQ, stars, prices, business info</>} />

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
            {KINDS.map((k) => (
              <button key={k.id} onClick={() => setKind(k.id)} className={`text-left p-3 rounded-xl border-2 transition ${kind === k.id ? 'border-sg-teal bg-sg-teal-soft' : 'border-sg-line bg-white hover:border-sg-line'}`}>
                <span className="block font-semibold text-sg-ink text-sm">{k.label}</span>
                <span className="block text-xs text-sg-muted mt-1">{k.hint}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-2xl border border-sg-line shadow-sm p-6 space-y-4">
              {kind === 'faq' ? (
                <>
                  {faqs.map((f, i) => (
                    <div key={i} className="border border-sg-line rounded-xl p-3 space-y-2 relative">
                      {faqs.length > 1 && (
                        <button onClick={() => setFaqs(faqs.filter((_, j) => j !== i))} className="absolute top-2 right-2 text-gray-400 hover:text-red-600" aria-label="Remove question"><X className="w-4 h-4" /></button>
                      )}
                      <input value={f.q} onChange={(e) => setFaqs(faqs.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)))} placeholder={`Question ${i + 1}`} className="w-full px-3 py-2 border border-sg-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sg-teal" />
                      <textarea value={f.a} onChange={(e) => setFaqs(faqs.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)))} placeholder="Answer" rows={2} className="w-full px-3 py-2 border border-sg-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sg-teal" />
                    </div>
                  ))}
                  <button onClick={() => setFaqs([...faqs, { q: '', a: '' }])} className="inline-flex items-center gap-1 text-sm font-medium text-sg-teal hover:text-sg-teal-dark"><Plus className="w-4 h-4" /> Add a question</button>
                </>
              ) : (
                FIELDS[kind].map((f) => (
                  <div key={f.key}>
                    <label className="block text-sm font-medium text-sg-body mb-1">{f.label}</label>
                    {f.type === 'select' ? (
                      <select value={v[f.key] || f.options![0]} onChange={(e) => set(f.key, e.target.value)} className="w-full px-3 py-2 border border-sg-line rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sg-teal">
                        {f.options!.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : f.type === 'textarea' ? (
                      <textarea value={v[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} rows={3} className="w-full px-3 py-2 border border-sg-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sg-teal" />
                    ) : (
                      <input value={v[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} className="w-full px-3 py-2 border border-sg-line rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sg-teal" />
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="bg-gray-900 rounded-2xl shadow-sm p-4 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-gray-300">Your code</span>
                <button onClick={copy} className="inline-flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg bg-sg-teal text-white hover:bg-sg-teal-dark">
                  {copied ? <><Check className="w-4 h-4" /> Copied</> : <><Copy className="w-4 h-4" /> Copy</>}
                </button>
              </div>
              <pre className="flex-1 text-xs text-emerald-300 overflow-auto whitespace-pre-wrap break-all max-h-[600px]">{code}</pre>
              <p className="text-xs text-gray-400 mt-3">
                Paste this code in the &lt;head&gt; of your page, then check it with{' '}
                <a href="https://search.google.com/test/rich-results" target="_blank" rel="noopener noreferrer" className="text-sg-muted hover:underline inline-flex items-center gap-1">Google&apos;s Rich Results Test <ExternalLink className="w-3 h-3" /></a>.
              </p>
            </div>
          </div>
        </div>
      </main>

      <ToolContent
        schemaId="schema-generator-faq"
        sections={[
          {
            h2: 'What is schema markup?',
            content: 'Schema markup (structured data) is a small piece of code that tells Google exactly what a page contains: a business with its address and opening hours, a product with its price, an article with its author, or a list of questions and answers. Google can then show richer results, such as rating stars, prices or FAQ, which attract more clicks.\n\nStructured data also helps AI assistants and AI search engines understand and quote your pages correctly.',
          },
          {
            h2: 'How to add it to your website',
            content: 'Choose a type, fill in the fields and copy the code. Paste it inside the <head> of the matching page (in WordPress, use a header code plugin or your SEO plugin). Then test the page with Google\'s Rich Results Test. Only describe what is really visible on the page: Google may ignore or penalise markup that does not match the content.',
          },
        ]}
        faqs={[
          { q: 'What is JSON-LD?', a: 'JSON-LD is the format Google recommends for structured data. It is a separate block of code, so you can add it without changing the design of your page.' },
          { q: 'Will schema markup improve my ranking?', a: 'Not directly, but rich results (stars, prices, FAQ) make your listing more visible and usually increase clicks. It also helps search engines and AI tools understand your content.' },
          { q: 'Can I add rating stars to any page?', a: 'Only when the page really shows reviews from customers. Adding ratings that visitors cannot see is against Google\'s guidelines.' },
          { q: 'Is the tool free?', a: 'Yes. The code is generated in your browser, for free and without registration.' },
        ]}
      />
      <Footer />
    </div>
  )
}
