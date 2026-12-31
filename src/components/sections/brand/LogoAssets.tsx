'use client';

import Image from 'next/image';
import { useState } from 'react';

import { useCopyToClipboard } from '@/components/hooks/useCopyToClipboard';
import { fetchText } from '@/utils/fetchText';

interface LogoPreviewProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

interface LogoAssetCardProps extends LogoPreviewProps {
  description: string;
}

function CopyStateIcon({ copied }: { copied: boolean }) {
  return (
    <svg
      className='size-4'
      fill='none'
      stroke='currentColor'
      viewBox='0 0 24 24'
    >
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeWidth={2}
        d={
          copied
            ? 'M5 13l4 4L19 7'
            : 'M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z'
        }
      />
    </svg>
  );
}

/** A logo with a button that copies its SVG source. */
function LogoPreview({ src, alt, title, className = '' }: LogoPreviewProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { isCopied, copyToClipboard } = useCopyToClipboard(2000);

  return (
    <div
      className={`relative flex h-48 items-center justify-center rounded-3xl bg-black/30 p-12 ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div>
        <Image
          src={src}
          alt={alt}
          width={0}
          height={0}
          className='h-16 w-auto object-contain'
          preload
        />
      </div>

      {/* Copy button overlay, always rendered so that the keyboard can reach it */}
      <div
        className={`absolute right-4 bottom-4 flex items-center gap-2 ${
          isHovered ? '' : 'opacity-0 has-focus-visible:opacity-100'
        }`}
      >
        <div className='px-2 py-1 text-xs text-white'>
          {isCopied ? 'Copied!' : 'Copy SVG'}
        </div>

        <button
          type='button'
          onClick={() => copyToClipboard(fetchText(src))}
          aria-label={`Copy ${title} SVG`}
          className='cursor-pointer rounded-full bg-white p-2 text-black transition-all duration-200 active:scale-90'
        >
          <CopyStateIcon copied={isCopied} />
        </button>
      </div>
    </div>
  );
}

function LogoAssetCard({
  src,
  alt,
  title,
  description,
  className = '',
}: LogoAssetCardProps) {
  return (
    <div className={`space-y-4 ${className}`}>
      <LogoPreview src={src} alt={alt} title={title} />
      <div>
        <h3 className='font-semibold text-white'>{title}</h3>
        <p className='mt-2 text-sm text-gray-400'>{description}</p>
      </div>
    </div>
  );
}

export function LogoAssets() {
  return (
    <section className='border-t border-gray-700 pb-16'>
      <div className='w-full lg:max-w-4xl'>
        <div>
          <h2 className='my-6 text-2xl font-semibold text-white'>
            Brand Logo Assets
          </h2>

          {/* Main Logo Display */}
          <div className='mt-8 rounded-lg bg-gray-900/50 p-8'>
            <div>
              <h3 className='font-semibold text-white'>Full Logo</h3>
              <p className='mt-2 text-sm text-gray-400'>
                The Neverland full logo is the primary visual element of the
                brand, representing it across digital platforms and materials.
              </p>
            </div>
            <LogoPreview
              src='/assets/brand/full.svg'
              alt='Logo'
              title='Full Logo'
              className='mt-4 mb-6'
            />
          </div>

          {/* Logo Variants Grid */}
          <div className='mt-8 rounded-lg bg-gray-900/50 p-8'>
            <div className='grid grid-cols-1 gap-8 md:grid-cols-3'>
              {/* Logomark Section */}
              <LogoAssetCard
                src='/assets/brand/logomark.svg'
                alt='Neverland Logomark'
                title='Logomark'
                description='The Neverland Stars logomark is the primary visual element of the brand.'
                className='col-span-1'
              />

              {/* Wordmark Section */}
              <LogoAssetCard
                src='/assets/brand/wordmark.svg'
                alt='Neverland Wordmark'
                title='Wordmark'
                description='The Neverland wordmark is supported and extended by our typography and often used in the Neverland logo as a secondary element.'
                className='col-span-2'
              />
            </div>
          </div>

          {/* Usage Guidelines */}
          <div className='mt-8 rounded-lg bg-gray-900/50 p-8'>
            <h3 className='mb-4 text-xl font-semibold text-white'>
              Usage Guidelines
            </h3>
            <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
              <div>
                <h4 className='mb-2 font-semibold text-white'>Clearspace</h4>
                <p className='text-sm text-gray-300'>
                  Always leave sufficient space around the logo to avoid visual
                  clutter. Use the height of the logomark as the minimum
                  required clearspace.
                </p>
              </div>
              <div>
                <h4 className='mb-2 font-semibold text-white'>Minimum Size</h4>
                <p className='text-sm text-gray-300'>
                  To ensure legibility, the full logo should not be scaled below
                  24px in height, and the logomark should not be scaled below
                  64px in both height and width.
                </p>
              </div>
            </div>
          </div>

          {/* Clearspace Example */}
          <div className='mt-8 rounded-lg bg-gray-900/50 p-8'>
            <h3 className='mb-4 text-xl font-semibold text-white'>
              Clearspace Example
            </h3>
            <p className='mb-6 text-sm text-gray-300'>
              The following example demonstrates the minimum clearspace
              requirements around the Neverland logo.
            </p>
            <div className='rounded-lg bg-black/30 p-2 lg:p-18'>
              <div className='flex items-center justify-center'>
                <div>
                  <Image
                    src='/assets/brand/clearspace.svg'
                    alt='Logo'
                    width={0}
                    height={0}
                    className='w-auto object-contain lg:h-125'
                    preload
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
