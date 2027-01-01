import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata } from 'next';

import { CustomScrollIndicator } from '@/components/ui/CustomScrollIndicator';
import { PixieDust } from '@/components/ui/PixieDust';
import { UserbaseProvider } from '@/lib/UserbaseContext';
import { SITE_URL } from '@/utils/links';

import { fontVariables } from './fonts';
import './globals.css';

const title = 'Neverland Money';
const description =
  'Neverland is a decentralized lending platform that reimagines DeFi incentives through sustainable veTokenomics, governance rewards, advanced yield strategies, self-repaying loans, and more.';

export const metadata: Metadata = {
  title,
  description,
  metadataBase: new URL(SITE_URL),
  manifest: '/site.webmanifest',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title,
    description,
    url: SITE_URL,
    siteName: 'Neverland Money',
    images: [
      {
        url: '/assets/images/og-banner.webp',
        width: 1200,
        height: 675,
        alt: 'Neverland Money',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/assets/images/og-banner.webp'],
  },
  keywords: [
    'decentralized finance',
    'lending',
    'crypto',
    'interest',
    'blockchain',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang='en'>
      <body className={`${fontVariables} bg-black text-white antialiased`}>
        <UserbaseProvider>
          <div id='scroll-container'>{children}</div>
          <CustomScrollIndicator />
          <PixieDust />
          <SpeedInsights />
          <Analytics />
        </UserbaseProvider>
      </body>
    </html>
  );
}
