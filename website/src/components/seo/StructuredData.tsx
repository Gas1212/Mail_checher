// Site-wide structured data (JSON-LD), rendered in the server HTML so search engines
// and AI crawlers read it without running JavaScript. Only facts that are true.

const BASE = 'https://sugesto.xyz'

export const ORGANIZATION_ID = `${BASE}/#organization`
export const WEBSITE_ID = `${BASE}/#website`

const SITE_GRAPH = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': ORGANIZATION_ID,
      name: 'Sugesto',
      url: BASE,
      logo: { '@type': 'ImageObject', url: `${BASE}/android-chrome-512x512.png`, width: 512, height: 512 },
      email: 'contact@sugesto.xyz',
      contactPoint: {
        '@type': 'ContactPoint',
        email: 'contact@sugesto.xyz',
        contactType: 'customer support',
        availableLanguage: ['en'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      name: 'Sugesto',
      url: BASE,
      description: 'Free online tools for email validation, email marketing, SEO, PDF, images and audio.',
      publisher: { '@id': ORGANIZATION_ID },
      inLanguage: 'en',
    },
  ],
}

/** Renders a JSON-LD block. `<` is escaped so text can never close the script tag. */
export function JsonLd({ data, id }: { data: object; id?: string }) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

export default function StructuredData() {
  return <JsonLd id="site-schema" data={SITE_GRAPH} />
}
