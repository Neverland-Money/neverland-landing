'use client';

import Image from 'next/image';
import { useRef } from 'react';

import ActionButton from '@/components/ui/ActionButton';
import { Ice } from '@/components/ui/Ice';
import { NeverlandStars } from '@/components/ui/NeverlandStars';
import { RevenueCard } from '@/components/ui/RevenueCard';
import { Sea } from '@/components/ui/Sea';
import { StarLetter } from '@/components/ui/SectionHeading';
import StarrySky from '@/components/ui/StarrySky';
import { useUserbaseContext } from '@/lib/UserbaseContext';
import { useWinter } from '@/lib/winter';
import { APP_URL } from '@/utils/links';

// Every layer of the scene is a 3:2 picture that covers the section from the
// bottom, so on a narrow screen its width follows the height
const SCENE = {
  alt: '',
  fill: true,
  sizes: 'max(100vw, 150vh)',
  className: 'object-cover object-bottom',
};

export default function HeroSection() {
  const { revenue } = useUserbaseContext();
  const winter = useWinter();
  const picture = useRef<HTMLImageElement>(null);
  const neverlandStars = useRef<HTMLDivElement>(null);
  const winterFade = `transition-[opacity,display] transition-discrete duration-1000 starting:opacity-0 ${winter.isOn ? '' : 'hidden opacity-0'}`;

  return (
    <div className='relative flex h-screen max-h-250 min-h-190 w-full flex-col overflow-hidden bg-[#01020D] md:max-h-none md:min-h-236 md:justify-center'>
      <Image
        {...SCENE}
        src='/assets/images/hero/background-gradient.webp'
        preload
      />
      {/* Northern lights behind the stars, soft enough for a tiny picture */}
      {winter.isSeason && (
        <div
          aria-hidden='true'
          className={`absolute top-[4%] right-[-6%] z-1 h-[46%] w-[125%] md:w-[72%] ${winterFade}`}
        >
          <div className='motion-safe:animate-aurora size-full bg-[url(/assets/images/hero/aurora.webp)] bg-size-[100%_100%] opacity-28' />
        </div>
      )}
      <StarrySky keepClear={neverlandStars} />
      <div className='@container-size absolute inset-0 z-3'>
        <Image
          {...SCENE}
          ref={picture}
          src='/assets/images/hero/background.webp'
          preload
        />
        {/* Snow on the mountain, drawn to line up with the picture above */}
        {winter.isSeason && (
          <Image
            {...SCENE}
            src='/assets/images/hero/mountain-snow.webp'
            className={`object-cover object-bottom ${winterFade}`}
          />
        )}
        {/* As large as the pictures, including what they leave outside */}
        <div className='absolute bottom-0 left-1/2 aspect-3/2 w-[max(100cqw,150cqh)] -translate-x-1/2'>
          <Sea picture={picture} />
          {winter.isSeason && <Ice className={winterFade} />}
        </div>
      </div>
      {/* Shadows at the bottom, into the next section, and behind the header */}
      <div className='absolute inset-0 z-4 bg-[linear-gradient(0deg,#040211_1%,rgba(5,2,18,0)_9%,rgba(5,2,18,0)_48%,rgba(5,2,18,0.6)_100%)]' />

      {/* Over the text's box, which would keep the mouse from them */}
      <NeverlandStars
        ref={neverlandStars}
        className='absolute top-16 right-0 z-7 md:top-[13%] md:right-[17%]'
      />

      {/* On a phone it ends at the horizon, so that the card stands over the
          water of the picture */}
      <div className='relative z-6 mx-auto flex h-[86%] w-full max-w-7xl flex-col items-center px-5 pt-18 text-center md:h-auto md:items-start md:text-left'>
        <h1
          aria-label='Magic and Pixie Dust on chain'
          className='font-cinzel mt-auto max-w-237.5 text-[clamp(42px,6.2vw,80px)] leading-none font-normal text-white uppercase [text-shadow:2px_2px_4px_#070321]'
        >
          <span aria-hidden='true'>
            Magic and Pixie <br className='hidden md:block' />
            Dust{' '}
            <span className='whitespace-nowrap'>
              <StarLetter left={0.419} top={0.45}>
                o
              </StarLetter>
              n chain
            </span>
          </span>
        </h1>
        <p className='mt-3.5 max-w-113.75 text-lg leading-[1.4] text-white [text-shadow:2px_2px_4px_#070321]'>
          Neverland is a next-generation lending protocol fusing the most
          secure, battle-tested lending technology with proprietary veTokenomics
          and rewards.
        </p>
        <ActionButton
          text='Enter App'
          href={APP_URL}
          className='mt-8 w-60 md:mt-13'
          buttonName='enter_app'
          buttonLocation='hero_section'
        />
        <div className='mt-auto w-full pt-6 md:mt-18 md:w-auto md:pt-0'>
          <RevenueCard revenue={revenue} />
        </div>
      </div>
    </div>
  );
}
