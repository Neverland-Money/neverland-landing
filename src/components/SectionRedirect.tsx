'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import LiquidGlass from '@/components/ui/LiquidGlass';

interface SectionRedirectProps {
  anchor: string;
  label: string;
}

/** Sends a section route to that section's anchor on the home page. */
export default function SectionRedirect({
  anchor,
  label,
}: SectionRedirectProps) {
  const router = useRouter();

  useEffect(() => {
    // Replace, so that Back does not bounce the visitor forward again
    router.replace(`/#${anchor}`);
  }, [router, anchor]);

  return (
    <div className='relative flex min-h-screen items-center justify-center'>
      {/* Background gradient */}
      <div className='absolute inset-0 bg-linear-to-b from-[#0a0a1a] via-[#2a1a4a] to-[#4a2a6a]' />
      {/* Background image */}
      <div className='absolute inset-0'>
        <Image
          src='/assets/images/features/background.webp'
          alt=''
          fill
          className='object-cover'
          preload
        />
      </div>
      {/* iOS 26-style glass container */}
      <LiquidGlass blur='sm' padding='p-10'>
        <div className='flex flex-col items-center justify-center space-y-5'>
          <div className='relative'>
            {/* Glow effect */}
            <div className='absolute -inset-2 rounded-full bg-purple-500/30 blur-lg' />
            {/* Outer circle */}
            <div className='relative size-16 rounded-full border-4 border-purple-300/40' />
            {/* Spinning inner circle */}
            <div className='absolute top-0 left-0 size-16 animate-spin rounded-full border-t-4 border-l-4 border-purple-500' />
          </div>

          <p className='font-lexend mt-2 text-center text-white/90 drop-shadow-lg'>
            Redirecting to <span className='font-bold'>{label}</span> section...
          </p>
        </div>
      </LiquidGlass>
    </div>
  );
}
