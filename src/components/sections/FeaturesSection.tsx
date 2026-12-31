'use client';

import Image from 'next/image';
import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import FadeInWhenVisible from '@/components/ui/FadeInWhenVisible';
import { getGlare } from '@/utils/glare';

export const FEATURES_BACKGROUND = `
            linear-gradient(0deg, rgba(0, 0, 0, 0.00) 60%, #050212 100%), 
            linear-gradient(0deg, #050212 0%, rgba(5, 2, 18, 0.00) 15%), 
            url('/assets/images/features/background.webp') lightgray 50% / cover no-repeat
            `;

function FeatureCard({
  title,
  description,
  descriptionClassName,
  invert = false,
  glarePosition,
  glareOpacity,
}: {
  title: string;
  description: string;
  descriptionClassName: string;
  invert?: boolean;
  glarePosition: { x: number; y: number };
  glareOpacity: number;
}) {
  const flip = invert ? 'scale-x-[-1] ' : '';

  return (
    <div
      className='relative flex h-62.5 w-93.75 flex-col items-center gap-2 rounded-2xl border border-white/20 px-11.25 py-18.75 backdrop-blur-[6px] transition-all duration-300 hover:border-white/30 lg:size-92.5 lg:py-30.5'
      style={
        {
          '--glare-x-position': `${(invert ? 1 - glarePosition.x : glarePosition.x) * 100}%`,
          '--glare-y-position': `${glarePosition.y * 100}%`,
          '--glare-opacity': glareOpacity,
        } as React.CSSProperties
      }
    >
      {/* Card Background Frame */}
      <div className='absolute inset-0 overflow-hidden rounded-2xl'>
        {/* Dynamic Glare */}
        <div
          className='pointer-events-none absolute z-10 rounded-2xl transition-all duration-500 ease-out'
          style={{
            top: '-50%',
            left: '-50%',
            width: '200%',
            height: '200%',
            background:
              'radial-gradient(circle at var(--glare-x-position) var(--glare-y-position), rgba(255, 255, 255, var(--glare-opacity)) 0%, transparent 60%)',
            mixBlendMode: 'soft-light',
          }}
        />
        {/* Mobile Frame */}
        <Image
          src='/assets/images/features/frame-wide.webp'
          alt=''
          sizes='(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
          fill
          className={`${flip}object-cover lg:hidden`}
        />
        {/* Desktop Frame */}
        <Image
          src='/assets/images/features/frame.webp'
          alt=''
          sizes='(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
          fill
          className={`hidden ${flip}object-cover lg:block`}
        />
      </div>

      {/* Content */}
      <div className='relative z-10 flex flex-col items-center gap-2 text-center'>
        <h3 className='font-cinzel text-xl leading-[110%] font-normal text-white uppercase sm:text-2xl lg:text-[24px]'>
          {title}
        </h3>
        <p
          className={`font-quicksand ${descriptionClassName} text-sm leading-[140%] text-white/80 sm:text-base`}
        >
          {description}
        </p>
      </div>
    </div>
  );
}

export default function FeaturesSection() {
  // Track scroll position to update glare effect
  const sectionRef = useRef<HTMLElement>(null);
  const scrollYRef = useRef(0);
  const [sectionTop, setSectionTop] = useState(0);
  const [sectionHeight, setSectionHeight] = useState(0);
  const [glarePosition, setGlarePosition] = useState({ x: 0.2, y: 0.2 });
  const [glareOpacity, setGlareOpacity] = useState(0);
  const [windowWidth, setWindowWidth] = useState(0);

  // Glare opacity factor by screen width
  const glareOpacityFactor = useCallback(() => {
    // Desktop default
    let opacityFactor = 0.5;

    // Adjust based on screen width breakpoints
    if (windowWidth > 0) {
      if (windowWidth < 640) {
        // Mobile
        opacityFactor = 0.25;
      } else if (windowWidth < 1024) {
        // Tablet
        opacityFactor = 0.2;
      }
    }

    return opacityFactor;
  }, [windowWidth]);

  // We'll use this function to update the glare based on current scroll position
  const updateGlareEffect = useCallback(() => {
    if (sectionTop && sectionHeight) {
      const currentScrollY = scrollYRef.current;

      const { progress: scrollProgress, position } = getGlare(
        currentScrollY,
        sectionTop,
        sectionHeight,
      );

      // Update glare position based on scroll progress
      setGlarePosition(position);

      // Pulse the glare opacity based on scroll
      setGlareOpacity(
        0.4 + Math.sin(scrollProgress * Math.PI) * glareOpacityFactor(),
      ); // Varies from 0.4 up to 0.4 + the opacity factor
    }
  }, [sectionTop, sectionHeight, glareOpacityFactor]);

  // Measure the section and set up the scroll listener
  useEffect(() => {
    // Initialize window width
    setWindowWidth(window.innerWidth);

    // Measure the section position only once on mount
    if (sectionRef.current) {
      const rect = sectionRef.current.getBoundingClientRect();
      setSectionTop(rect.top + window.scrollY);
      setSectionHeight(rect.height);
    }

    // Initialize scroll position
    scrollYRef.current = window.scrollY;

    // Initial update of glare effect
    updateGlareEffect();

    // Add scroll listener
    const handleScrollEvent = () => {
      scrollYRef.current = window.scrollY;
      // Request animation frame to throttle updates
      requestAnimationFrame(updateGlareEffect);
    };

    // Add resize listener
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('scroll', handleScrollEvent);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('scroll', handleScrollEvent);
      window.removeEventListener('resize', handleResize);
    };
  }, [updateGlareEffect]);

  return (
    <section
      ref={sectionRef}
      className='relative min-h-screen w-full overflow-hidden'
    >
      {/* Background Image with Gradients */}
      <div
        className='absolute inset-0 z-0'
        style={{ background: FEATURES_BACKGROUND }}
      />

      {/* Content */}
      <div className='relative z-10 flex min-h-screen w-full flex-col items-center px-4 pt-28 pb-16 sm:px-6 lg:px-8 lg:pt-36'>
        {/* Header Section */}
        <FadeInWhenVisible delay={0} y={20}>
          <div className='mb-16 flex w-82.25 max-w-sm flex-col items-center gap-3 text-center lg:mb-25'>
            <h2 className='font-cinzel text-4xl leading-[110%] font-normal text-white uppercase sm:text-5xl lg:text-6xl'>
              Key Features
            </h2>
            <p className='font-quicksand text-base leading-[140%] text-white sm:text-lg'>
              Discover the magical features that make Neverland the perfect DeFi
              experience.
            </p>
          </div>
        </FadeInWhenVisible>

        {/* Feature Cards */}
        <FadeInWhenVisible delay={0} y={20}>
          <div className='flex w-full max-w-6xl flex-col items-center gap-5 lg:flex-row lg:justify-center'>
            {/* Capital Efficiency Card with dynamic glare */}
            <FeatureCard
              title='Capital Efficiency'
              description='Advanced automated looping strategies ensure users leverage low-utilization pools to maximize earnings.'
              descriptionClassName='max-w-70'
              glarePosition={glarePosition}
              glareOpacity={glareOpacity}
            />

            {/* Self-Repaying Loans Card with dynamic glare */}
            <FeatureCard
              title='Self-Repaying Loans'
              description='Set-and-forget feature to automatically leverage platform incentives into loan repayments, providing a carefree, magical experience.'
              descriptionClassName='max-w-74.75'
              invert
              glarePosition={glarePosition}
              glareOpacity={glareOpacity}
            />
          </div>
        </FadeInWhenVisible>
      </div>
    </section>
  );
}
