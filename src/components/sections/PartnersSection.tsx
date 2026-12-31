'use client';

import {
  type AnimationPlaybackControls,
  animate,
  motion,
  useMotionValue,
} from 'motion/react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import FadeInWhenVisible from '@/components/ui/FadeInWhenVisible';
import PartnerCard from '@/components/ui/PartnerCard';
import { StarIcon } from '@/components/ui/StarIcon';

// Partner logo components
function PartnerLogo({ src, alt }: { src: string; alt: string }) {
  return (
    <div className='flex size-16 items-center justify-center lg:size-24'>
      <Image
        src={src}
        alt={alt}
        width={120}
        height={120}
        className='object-cover'
        preload
      />
    </div>
  );
}

const basePartners = [
  {
    name: 'Monad',
    logo: <PartnerLogo src='/assets/images/partners/monad.svg' alt='Monad' />,
    href: 'https://monad.xyz',
  },
  {
    name: 'Aave',
    logo: <PartnerLogo src='/assets/images/partners/aave.svg' alt='Aave' />,
    href: 'https://aave.com',
  },
  {
    name: 'Chainlink',
    logo: (
      <PartnerLogo
        src='/assets/images/partners/chainlink.svg'
        alt='Chainlink'
      />
    ),
    href: 'https://chain.link',
  },
  {
    name: 'Velodrome',
    logo: (
      <PartnerLogo
        src='/assets/images/partners/velodrome.svg'
        alt='Velodrome'
      />
    ),
    href: 'https://velodrome.finance/',
  },
];

const partners = Array.from({ length: 4 }, () => basePartners).flat();

export default function PartnersSection() {
  const [movementDistance, setMovementDistance] = useState('-400px');
  const x = useMotionValue(0);
  const animationRef = useRef<AnimationPlaybackControls | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 768;

      // Calculate exact pixel movement based on card + gap dimensions
      const cardWidth = mobile ? 120 : 240;
      const gapSize = mobile ? 80 : 20; // gap-20 on mobile, gap-5 on desktop
      const partnersCount = partners.length;

      // Loop distance of one complete set (each card plus its trailing gap)
      const oneSetWidth = partnersCount * (cardWidth + gapSize);

      setMovementDistance(`-${oneSetWidth}px`);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);

    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Start initial animation
  useEffect(() => {
    if (movementDistance !== '-400px') {
      animationRef.current = animate(
        x,
        [0, Number.parseFloat(movementDistance)],
        {
          duration: 120,
          repeat: Number.POSITIVE_INFINITY,
          repeatType: 'loop',
          ease: 'linear',
        },
      );
    }

    return () => {
      if (animationRef.current) {
        animationRef.current.stop();
      }
    };
  }, [movementDistance, x]);

  // Clear any pending resume timeout on unmount
  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  const handleInteractionStart = () => {
    // Clear any pending resume timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    animationRef.current?.pause();
  };

  const handleInteractionEnd = () => {
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Resume after 500ms. Playing the paused animation keeps its loop whole;
    // starting a new one from here would repeat only the rest of the strip.
    timeoutRef.current = setTimeout(() => {
      animationRef.current?.play();
    }, 500);
  };

  return (
    <section className='w-full py-25'>
      <div className='mx-auto flex max-w-[1540px] flex-col items-center gap-4 px-12.5 md:gap-24'>
        {/* Header Section */}
        <FadeInWhenVisible delay={0} y={20}>
          <div className='flex w-full max-w-160.25 flex-col items-center gap-3'>
            <h2 className='font-cinzel text-center text-[44px] leading-[110%] font-normal text-white uppercase'>
              <span className='relative inline-block'>
                O
                <span className='absolute top-[47%] left-[51%] -translate-1/2 transform'>
                  <StarIcon />
                </span>
              </span>
              ur Foundations
            </h2>
            <p className='font-quicksand w-full max-w-123.25 text-center text-lg leading-[140%] font-normal text-white'>
              We’re building Neverland on the shoulders of giants.
            </p>
          </div>
        </FadeInWhenVisible>

        {/* Partners Grid */}
        <div className='relative w-full overflow-hidden'>
          <motion.div
            className='flex min-h-75 items-center gap-20 md:gap-5'
            style={{ width: 'fit-content', x }}
            onMouseEnter={handleInteractionStart}
            onMouseLeave={handleInteractionEnd}
            onTouchStart={handleInteractionStart}
            onTouchEnd={handleInteractionEnd}
          >
            {/* Six copies for a seamless loop */}
            {Array.from({ length: 6 }, (_, copy) =>
              partners.map((partner, index) => (
                <PartnerCard
                  key={`${copy}-${index}`}
                  icon={partner.logo}
                  name={partner.name}
                  href={partner.href}
                />
              )),
            )}
          </motion.div>
          {/* Left gradient fade */}
          <div className='pointer-events-none absolute top-0 left-0 z-10 h-full w-32 bg-linear-to-r from-[#040211] to-transparent md:w-96' />
          {/* Right gradient fade */}
          <div className='pointer-events-none absolute top-0 right-0 z-10 h-full w-32 bg-linear-to-l from-[#040211] to-transparent md:w-96' />
        </div>
      </div>
    </section>
  );
}
