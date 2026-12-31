import type { Metadata } from 'next';

import Header from '@/components/layout/Header';
import PageBackground from '@/components/PageBackground';
import { BrandBanner } from '@/components/sections/brand/BrandBanner';
import { BrandDonts } from '@/components/sections/brand/BrandDonts';
import { BrandNavigation } from '@/components/sections/brand/BrandNavigation';
import { ColorPalette } from '@/components/sections/brand/ColorPalette';
import { DownloadSection } from '@/components/sections/brand/DownloadSection';
import { LogoAssets } from '@/components/sections/brand/LogoAssets';
import { Typography } from '@/components/sections/brand/Typography';
import ScrollToTopButton from '@/components/ui/ScrollToTopButton';
import { SITE_URL } from '@/utils/links';

const title = 'Brand Kit | Neverland Money';
const description =
  'Download Neverland brand assets and logos, and learn about our brand guidelines and usage policies.';

export const metadata: Metadata = {
  title,
  description,
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: '/brand',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/brand`,
    siteName: 'Neverland Money',
    images: [
      {
        url: '/assets/images/brand-page.webp',
        width: 1200,
        height: 675,
        alt: 'Brand Kit | Neverland Money',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/assets/images/brand-page.webp'],
  },
  keywords: ['brand kit', 'logo', 'assets', 'guidelines', 'Neverland'],
};

const divider = (
  <div className='mx-auto h-px w-full max-w-lg bg-linear-to-r from-transparent via-[#ffffff]/50 to-transparent' />
);

export default function BrandPage() {
  return (
    <main className='min-h-screen bg-[#01020D] py-16'>
      <PageBackground />

      {/* Content */}
      <div className='relative z-10 overflow-y-hidden lg:overflow-y-visible'>
        <Header />

        {/* Banner Section */}
        <BrandBanner />

        {/* Content Area */}
        <div className='font-lexend relative text-white'>
          <div className='mx-auto w-full lg:max-w-7xl'>
            <div className='flex flex-col lg:flex-row'>
              {/* Main Content - 75% on desktop, full width on mobile */}
              <div className='w-full px-6 pb-8 lg:w-3/4 lg:px-8'>
                {/* Mobile Navigation - Full width at top of logo section */}
                <div className='mb-8 lg:hidden'>
                  <BrandNavigation />
                </div>

                <section id='logo-assets'>
                  <LogoAssets />
                </section>

                {divider}

                <section id='color-palette'>
                  <ColorPalette />
                </section>

                {divider}

                <section id='typography'>
                  <Typography />
                </section>

                {divider}

                <section id='donts'>
                  <BrandDonts />
                </section>

                {divider}

                <section id='downloads'>
                  <DownloadSection />
                </section>
              </div>

              {/* Sticky Navigation Legend - 25% on desktop, hidden on mobile */}
              <aside className='hidden px-6 py-8 lg:block lg:w-1/4'>
                <div className='sticky top-24'>
                  <BrandNavigation />
                </div>
              </aside>
            </div>
          </div>
        </div>

        {/* End of document marker */}
        <div className='text-center'>
          <div className='text-2xl font-light tracking-widest text-purple-300/50'>
            • • •
          </div>
        </div>

        <ScrollToTopButton />
      </div>
    </main>
  );
}
