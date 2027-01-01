'use client';

import Image from 'next/image';
import Link from 'next/link';
import { type ReactNode, useState } from 'react';
import Tilt from 'react-parallax-tilt';

import { useReducedMotion } from '@/components/hooks/useReducedMotion';
import { useScrollToSection } from '@/components/hooks/useScrollToSection';
import ActionButton from '@/components/ui/ActionButton';
import FadeInWhenVisible from '@/components/ui/FadeInWhenVisible';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StarIcon } from '@/components/ui/StarIcon';

const CHARACTERS = [
  { image: 'pirate-10-ruby-legendary', name: 'Cpt George Redwake, pirate' },
  { image: 'mermaid-7-ruby-epic', name: 'Kailani, mermaid' },
  { image: 'lostboy-10-emerald-fine', name: 'Curly, Lost Boy' },
  { image: 'pixie-8-sapphire-common', name: 'Luna, pixie' },
];

// Where a character stands, by how many turns away it is from the front. The
// ones beside the front are 5/6 of its size
const POSITIONS = [
  'z-3 -translate-x-1/2 -translate-y-[52%] shadow-[0_18px_60px_#0d0628]',
  'z-2 translate-x-[calc(-50%+57%)] -translate-y-[45%] rotate-11 scale-[0.83]',
  'z-1 -translate-x-1/2 -translate-y-1/2 scale-[0.6] opacity-0',
  'z-2 translate-x-[calc(-50%-57%)] -translate-y-[45%] -rotate-11 scale-[0.83]',
];

const CARD_TITLE =
  'font-cinzel leading-[1.15] font-normal text-balance uppercase';

interface CardProps {
  className: string;
  /** How far it leans, in degrees. A wide card needs less for the same effect */
  maxAngle: number;
  children: ReactNode;
}

/** A card that leans with the pointer, which shakes the snow off it. */
function Card({ className, maxAngle, children }: CardProps) {
  const isStill = useReducedMotion();

  return (
    <Tilt
      className='grid'
      perspective={1000}
      tiltEnable={!isStill}
      tiltMaxAngleX={maxAngle}
      tiltMaxAngleY={maxAngle}
      glareEnable
      glareMaxOpacity={isStill ? 0 : 0.2}
      glareColor='#be7af6'
      glarePosition='all'
      glareBorderRadius='16px'
      transitionSpeed={1500}
    >
      <article
        data-snow-ledge
        className={`relative isolate overflow-hidden rounded-2xl border border-white/20 bg-[#0d0628] ${className}`}
      >
        {/* The ends of the top edge, so the snow on it can tilt along */}
        <span data-snow-corner className='absolute -top-px -left-px' />
        <span data-snow-corner className='absolute -top-px -right-px' />
        {children}
      </article>
    </Tilt>
  );
}

function CharacterCard() {
  const [front, setFront] = useState(0);

  return (
    <Card
      maxAngle={8}
      className='flex min-h-150 flex-col bg-[radial-gradient(circle_at_50%_62%,#5b21c7,#1c0b4e_58%,#0d0628)]'
    >
      <div className='px-7.5 pt-7.5'>
        <h3 className={`${CARD_TITLE} text-[32px]`}>
          50 characters to collect
        </h3>
        <p className='mt-2.5 max-w-115 text-lg leading-[1.4] text-[#e4dbf7]'>
          Lock DUST and one of them arrives in your wallet as an NFT. It holds
          your vote and your weekly share of revenue, and you can trade it.
        </p>
      </div>
      <div aria-hidden='true' className='relative min-h-82.5 flex-1'>
        {CHARACTERS.map(({ image }, index) => (
          <Image
            key={image}
            src={`/assets/images/characters/${image}.webp`}
            alt=''
            width={640}
            height={640}
            sizes='300px'
            className={`absolute top-1/2 left-1/2 w-[min(300px,56%)] rounded-2xl transition duration-500 motion-reduce:transition-none ${
              POSITIONS[(index - front + CHARACTERS.length) % CHARACTERS.length]
            }`}
          />
        ))}
      </div>
      <div className='flex flex-wrap items-center justify-between gap-3 px-7.5 pb-7 sm:flex-nowrap'>
        <p
          aria-live='polite'
          className='font-cinzel text-lg leading-[1.4] sm:text-xl'
        >
          {CHARACTERS[front].name}
        </p>
        <ActionButton
          text='Meet another'
          className='shrink-0'
          buttonName='meet_another'
          buttonLocation='info_section'
          onClick={() => setFront((front + 1) % CHARACTERS.length)}
        />
      </div>
    </Card>
  );
}

export default function InfoGridSection() {
  const scrollToSection = useScrollToSection();

  return (
    <section
      id='about'
      className='mx-auto w-full max-w-7xl scroll-mt-10 px-5 py-14 md:pt-32.5 md:pb-37.5 lg:scroll-mt-0'
    >
      <FadeInWhenVisible y={20}>
        <div className='flex items-center justify-center gap-4.5'>
          <StarIcon className='hidden size-7 lg:block' />
          <SectionHeading>What is Neverland?</SectionHeading>
          <StarIcon className='hidden size-7 lg:block' />
        </div>
        <p className='mx-auto mt-4 mb-9 max-w-137.5 text-center text-lg leading-[1.4] md:mt-5.5 md:mb-19'>
          Neverland is a decentralized, non-custodial lending platform governed
          by the community through vote-escrow tokenomics, unlocking capital on
          chain.
        </p>
      </FadeInWhenVisible>

      <FadeInWhenVisible y={20} amount={0.05}>
        <div className='grid gap-5 xl:grid-cols-2'>
          <CharacterCard />
          <div className='grid gap-5 xl:grid-rows-2'>
            <Card maxAngle={8} className='min-h-72.5 pb-60 sm:pb-0'>
              {/* The mask fades the picture into the card, away from the text */}
              <div className='absolute inset-x-0 bottom-0 h-70 mask-[linear-gradient(transparent,#000_55%)] sm:inset-y-0 sm:right-auto sm:left-[46%] sm:h-auto sm:w-[66%] sm:mask-[linear-gradient(90deg,transparent,rgba(0,0,0,0.2)_18%,rgba(0,0,0,0.75)_38%,#000_54%)]'>
                <Image
                  src='/assets/images/info/instant-liquidity-image.webp'
                  alt=''
                  fill
                  sizes='(max-width: 639px) 100vw, (max-width: 1279px) 66vw, 410px'
                  className='object-cover object-[50%_78%]'
                />
              </div>
              <div className='relative max-w-107.5 p-7.5'>
                <h3 className={`${CARD_TITLE} text-[28px]`}>
                  Revenue comes back to you
                </h3>
                <p className='mt-2.5 text-lg leading-[1.4] text-[#e4dbf7]'>
                  100% of protocol revenue is reinvested into the ecosystem:
                  weekly USDC rewards for veDUST holders, incentives for DUST
                  liquidity providers, and funding for the Protocol Vault to
                  sustain long-term growth.
                </p>
              </div>
            </Card>

            <div className='grid gap-5 sm:grid-cols-2'>
              {/* The wider the card, the higher the pixie flies in it */}
              <Card
                maxAngle={12}
                className='min-h-72.5 md:max-xl:min-h-[max(360px,36vw)]'
              >
                <Image
                  src='/assets/images/info/optimization-image.webp'
                  alt=''
                  fill
                  sizes='(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 300px'
                  className='object-cover object-bottom'
                />
                <div className='relative px-6 py-6.5'>
                  <h3 className={`${CARD_TITLE} text-2xl`}>
                    Both sides earn DUST
                  </h3>
                  <p className='mt-2.5 text-[17px] leading-[1.4] text-[#e4dbf7]'>
                    Suppliers collect it. So do borrowers.
                  </p>
                </div>
              </Card>

              <Card
                maxAngle={12}
                className='flex min-h-72.5 flex-col bg-linear-to-b from-[#1c0b4e] to-[#3a1290]'
              >
                <div className='px-6 py-6.5'>
                  <h3 className={`${CARD_TITLE} text-2xl`}>
                    A profile worth showing
                  </h3>
                  <p className='mt-2.5 text-[17px] leading-[1.4] text-[#e4dbf7]'>
                    Levels, badges, titles and themes.{' '}
                    <Link
                      href='#profiles'
                      onClick={(event) => scrollToSection(event, 'profiles')}
                      className='text-white underline underline-offset-4 transition-colors hover:text-purple-300'
                    >
                      Have a look
                    </Link>
                  </p>
                </div>
                {/* Whole, except in the low row of a wide screen */}
                <div
                  aria-hidden='true'
                  className='relative mx-auto mt-auto mb-6.5 size-47.5 shrink-0 xl:absolute xl:-bottom-11.5 xl:left-1/2 xl:mb-0 xl:-translate-x-1/2'
                >
                  <Image
                    src='/assets/images/characters/lostboy-10.webp'
                    alt=''
                    width={156}
                    height={156}
                    className='absolute inset-[9%] size-[82%]'
                  />
                  <Image
                    src='/assets/images/characters/frame-emerald-fine.webp'
                    alt=''
                    width={190}
                    height={190}
                    className='absolute inset-0 size-full'
                  />
                </div>
              </Card>
            </div>
          </div>
        </div>
      </FadeInWhenVisible>
    </section>
  );
}
