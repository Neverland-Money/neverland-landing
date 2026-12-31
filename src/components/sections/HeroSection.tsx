'use client';

import Image from 'next/image';

import ActionButton from '@/components/ui/ActionButton';
import { RevenueCard } from '@/components/ui/RevenueCard';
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

  return (
    <div className='relative flex h-screen max-h-250 min-h-190 w-full flex-col justify-center overflow-hidden bg-[#01020D] md:max-h-none md:min-h-236'>
      <Image
        {...SCENE}
        src='/assets/images/hero/background-gradient.webp'
        preload
      />
      <StarrySky />
      <div className='absolute inset-0 z-3'>
        <Image {...SCENE} src='/assets/images/hero/background.webp' preload />
        {/* Snow on the mountain, drawn to line up with the picture above */}
        {winter.isSeason && (
          <Image
            {...SCENE}
            src='/assets/images/hero/mountain-snow.webp'
            className={`object-cover object-bottom transition-[opacity,display] transition-discrete duration-1000 starting:opacity-0 ${winter.isOn ? '' : 'hidden opacity-0'}`}
          />
        )}
      </div>
      {/* Shadows at the bottom, into the next section, and behind the header */}
      <div className='absolute inset-0 z-4 bg-[linear-gradient(0deg,#040211_1%,rgba(5,2,18,0)_9%,rgba(5,2,18,0)_48%,rgba(5,2,18,0.6)_100%)]' />

      <div className='relative z-6 mx-auto flex w-full max-w-7xl flex-col items-center px-5 pt-18 pb-21 text-center md:items-start md:pb-0 md:text-left'>
        <h1
          aria-label='Magic and Pixie Dust on Monad'
          className='font-cinzel max-w-237.5 text-[clamp(42px,6.2vw,80px)] leading-none font-normal text-white uppercase [text-shadow:2px_2px_4px_#070321]'
        >
          <span aria-hidden='true'>
            Magi
            <StarLetter left={0.416} top={0.475}>
              c
            </StarLetter>{' '}
            and Pixie <br className='hidden md:block' />
            Dust on{' '}
            <span className='whitespace-nowrap'>
              M
              <StarLetter left={0.419} top={0.45}>
                o
              </StarLetter>
              nad
            </span>
          </span>
        </h1>
        <p className='mt-3.5 max-w-113.75 text-lg leading-[1.4] text-white [text-shadow:2px_2px_4px_#070321]'>
          Neverland is a next-generation, Monad-native lending protocol fusing
          the most secure, battle-tested lending technology with proprietary
          veTokenomics.
        </p>
        <ActionButton
          text='Enter App'
          href={APP_URL}
          className='mt-8 w-60 md:mt-13'
          buttonName='enter_app'
          buttonLocation='hero_section'
        />
        <div className='mt-10 w-full md:mt-18 md:w-auto'>
          <RevenueCard revenue={revenue} />
        </div>
      </div>
    </div>
  );
}
