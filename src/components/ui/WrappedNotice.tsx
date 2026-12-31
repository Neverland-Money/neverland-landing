'use client';

import Image from 'next/image';

import { answerWrapped, useWrappedPhase } from '@/lib/wrapped';
import { EventNames, trackEvent } from '@/utils/analytics';
import { WRAPPED_URL } from '@/utils/links';

/** Invites the visitor to Neverland Wrapped, once per browser. */
export function WrappedNotice() {
  const phase = useWrappedPhase();

  const answer = (buttonName: string) => {
    trackEvent(EventNames.BUTTON_CLICK, {
      button_name: buttonName,
      button_location: 'wrapped_card',
    });
    answerWrapped();
  };

  if (phase !== 'card') return null;

  return (
    // On a wide window too short for the header and the card, it waits for more room
    <aside
      aria-labelledby='wrapped-notice-title'
      data-snow-ledge
      className='group fixed right-3 bottom-[calc(12px+env(safe-area-inset-bottom))] left-3 z-40 ml-auto max-w-120 rounded-3xl bg-linear-to-b from-[#370f64] to-[#2a0b51] py-4.5 pr-4.5 pl-38 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_28px_64px_-18px_rgba(4,0,16,0.95)] transition duration-800 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none max-[359px]:pl-30.5 md:right-6 md:bottom-6 md:left-auto md:min-h-53 md:w-120 md:rounded-[28px] md:py-6 md:pr-6 md:pl-54 starting:translate-y-7 starting:opacity-0 md:[@media(max-height:305px)]:hidden max-md:[@media(max-height:340px)]:px-4.5 max-md:[@media(max-height:340px)]:py-3.5 md:[@media(max-height:340px)]:min-h-0 md:[@media(max-height:340px)]:py-3.5'
    >
      {/* Zoomed in this far, the text needs the room more than the art does */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-y-0 left-0 w-35 max-[359px]:w-28 md:w-49 max-md:[@media(max-height:340px)]:hidden'
      >
        <Image
          src='/assets/images/wrapped/window.webp'
          alt=''
          width={567}
          height={600}
          unoptimized
          loading='eager'
          className='size-full rounded-l-3xl mask-r-from-82% object-cover object-top md:rounded-l-[28px]'
        />
        {/* She flies out past the frame, toward the words */}
        <Image
          src='/assets/images/wrapped/nadette.webp'
          alt=''
          width={420}
          height={432}
          unoptimized
          loading='eager'
          className='absolute bottom-1.5 left-2 h-auto w-33 drop-shadow-[0_0_14px_rgba(255,224,150,0.5)] transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-has-[a:is(:hover,:active,:focus-visible)]:translate-x-1.25 group-has-[a:is(:hover,:active,:focus-visible)]:-translate-y-2 group-has-[a:is(:hover,:active,:focus-visible)]:-rotate-4 motion-reduce:transition-none max-[359px]:left-1 max-[359px]:w-27 md:left-4.5 md:w-43'
        />
      </div>

      <p className='pr-6 text-[10px]/4 font-semibold tracking-[0.04em] text-[#d4cedc] uppercase md:text-[11px]/4 md:tracking-widest'>
        Neverland Wrapped 2026
      </p>
      <h2
        id='wrapped-notice-title'
        className='font-cinzel-decorative mt-1.5 text-[17px] leading-[1.3] text-balance md:text-xl/[1.3]'
      >
        Your year is written in the stars.
      </h2>
      <p className='mt-2 text-sm font-medium text-balance text-[#d4cedc]'>
        Nadette left the window open for you.
      </p>
      <a
        data-snow-ledge
        href={WRAPPED_URL}
        target='_blank'
        rel='noopener noreferrer'
        onClick={() => answer('wrapped_open')}
        onAuxClick={(event) => {
          if (event.button === 1) answer('wrapped_open');
        }}
        className='mt-3 flex min-h-11 items-center justify-center rounded-full bg-linear-to-b from-[#c757d8] to-[#9a00b2] px-3 text-sm font-bold whitespace-nowrap outline-offset-3 outline-white/70 hover:from-[#cf6edd] hover:to-[#b500d1] focus-visible:outline-2 active:from-[#9125a1] active:to-[#9a00b2] md:mt-4 md:inline-flex md:px-6'
      >
        See My Year
      </a>
      <button
        type='button'
        aria-label='Close the Neverland Wrapped invitation'
        onClick={() => answer('wrapped_close')}
        className='absolute top-1.5 right-1.5 flex size-11 cursor-pointer items-center justify-center rounded-full text-white/70 outline-white/70 hover:text-white focus-visible:outline-2'
      >
        <svg
          viewBox='0 0 18 18'
          aria-hidden='true'
          className='size-4.5 fill-none stroke-current stroke-2'
          strokeLinecap='round'
        >
          <path d='m4 4 10 10M14 4 4 14' />
        </svg>
      </button>
    </aside>
  );
}
