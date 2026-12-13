import { Metadata } from 'next';
import { OG_IMAGE } from '@/lib/toolSeo';

export const metadata: Metadata = {
  title: 'Pricing: Free and Pro Plans',
  description: 'Start free with 100 credits a month. Pro is $12 a month with 10,000 credits, SMTP check, bulk validation and priority support. Cancel anytime.',
  keywords: ['pricing', 'email validation pricing', 'email checker plans', 'subscription', 'free email validation', 'premium plans'],
  openGraph: {
    images: OG_IMAGE,
    title: 'Pricing - Sugesto',
    description: 'Start free with 100 credits a month. Pro is $12 a month with 10,000 credits. Cancel anytime.',
    url: 'https://sugesto.xyz/pricing',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pricing - Sugesto',
    description: 'Start free. Pro is $12 a month with 10,000 credits.',
  },
  alternates: {
    canonical: 'https://sugesto.xyz/pricing',
  },
};

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
