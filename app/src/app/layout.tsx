import type { Metadata } from 'next'
import { IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google'
import './globals.css'
import GoogleOAuthProvider from '@/components/providers/GoogleOAuthProvider'
import GoogleTagManager, { GoogleTagManagerNoScript } from '@/components/analytics/GoogleTagManager'
import LegalFooter from '@/components/layout/LegalFooter'

const plexSans = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-plex-sans', display: 'swap' })
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['500'], variable: '--font-plex-mono', display: 'swap' })

export const metadata: Metadata = {
  title: 'Sugesto - Professional Email Validation & SEO Tools',
  description: 'Professional email validation and SEO tools with syntax, DNS, SMTP verification, sitemap validation and more',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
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
      </head>
      <body className={`${plexSans.variable} ${plexMono.variable} font-sans`}>
        <GoogleTagManagerNoScript />
        <GoogleOAuthProvider>
          {children}
        </GoogleOAuthProvider>
        <LegalFooter />
      </body>
    </html>
  )
}
