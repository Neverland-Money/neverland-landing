import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata } from 'next';
import {
  Cinzel,
  Cinzel_Decorative,
  Geist,
  Geist_Mono,
  Lexend,
  Merriweather,
  Quicksand,
} from 'next/font/google';

import SmoothScroll from '@/components/SmoothScroll';
import { UserbaseProvider } from '@/lib/UserbaseContext';
import { SITE_URL } from '@/utils/links';
import './globals.css';

const merriweather = Merriweather({
  weight: ['300', '400', '700', '900'],
  subsets: ['latin'],
  variable: '--font-merriweather',
  display: 'swap',
});

const cinzel = Cinzel({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-cinzel',
  display: 'swap',
});

const cinzel_decorative = Cinzel_Decorative({
  weight: ['400', '700', '900'],
  subsets: ['latin'],
  variable: '--font-cinzel-decorative',
  display: 'swap',
});

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const lexend = Lexend({
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  subsets: ['latin'],
  variable: '--font-lexend',
  display: 'swap',
});

const quicksand = Quicksand({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-quicksand',
  display: 'swap',
});

const title = 'Neverland Money';
const description =
  'Neverland is a decentralized lending platform that reimagines DeFi incentives through sustainable veTokenomics, governance rewards, advanced yield strategies, self-repaying loans, and more. Coming soon on Monad!';

export const metadata: Metadata = {
  title,
  description,
  metadataBase: new URL(SITE_URL),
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
      <body
        className={`${merriweather.variable} ${cinzel.variable} ${cinzel_decorative.variable} ${geistSans.variable} ${geistMono.variable} ${lexend.variable} ${quicksand.variable} bg-black text-white antialiased`}
      >
        <UserbaseProvider>
          <SmoothScroll>
            {children}
            <SpeedInsights />
            <Analytics />
          </SmoothScroll>
        </UserbaseProvider>
      </body>
    </html>
  );
}
