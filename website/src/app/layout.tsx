import type { Metadata } from 'next'
import { IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google'
import './globals.css'
import GoogleTagManager, { GoogleTagManagerNoScript } from '@/components/analytics/GoogleTagManager'
import StructuredData from '@/components/seo/StructuredData'

const plexSans = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-plex-sans', display: 'swap' })
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['500'], variable: '--font-plex-mono', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL('https://sugesto.xyz'),
  title: {
    default: 'Sugesto - Free Email, SEO, PDF & AI Tools',
    template: '%s - Sugesto',
  },
  description: 'Free online tools for email validation, email marketing, SEO, PDF, images and audio. Most need no account.',
  keywords: ['email validation', 'email checker', 'SMTP verification', 'DNS lookup', 'SEO tools', 'sitemap validator'],
  authors: [{ name: 'Sugesto' }],
  creator: 'Sugesto',
  publisher: 'Sugesto',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Sugesto',
    title: 'Sugesto - Free Email, SEO, PDF & AI Tools',
    description: 'Free online tools for email validation, email marketing, SEO, PDF, images and audio. Most need no account.',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Sugesto – free email, SEO, PDF and AI tools' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sugesto - Free Email, SEO, PDF & AI Tools',
    description: 'Free online tools for email validation, email marketing, SEO, PDF, images and audio.',
    images: ['/og.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <GoogleTagManager />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <meta httpEquiv="x-ua-compatible" content="ie=edge" />
      </head>
      <body className={`${plexSans.variable} ${plexMono.variable} font-sans`}>
        <GoogleTagManagerNoScript />
        <StructuredData />
        {children}
      </body>
    </html>
  )
}
