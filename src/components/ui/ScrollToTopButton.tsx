'use client';

import { motion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useScrollContext } from '@/components/SmoothScroll';
import {
  BUTTON_GRADIENT,
  BUTTON_SHADOW,
  BUTTON_SHADOW_ACTIVE,
  BUTTON_SPRING,
} from '@/components/ui/buttonStyles';
import { useWrappedPhase } from '@/lib/wrapped';
import { EventNames, trackEvent } from '@/utils/analytics';
import { scrollToEasing } from '@/utils/scrollEasing';

export default function ScrollToTopButton() {
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const { lenis } = useScrollContext();
  // The Wrapped card sits in the same corner of the home page
  const isHomePage = usePathname() === '/';
  const isCornerTaken = useWrappedPhase() === 'card' && isHomePage;

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > window.innerHeight * 0.3;
      setShowScrollButton(scrolled);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    setIsScrolling(true);
    if (lenis) {
      try {
        lenis.scrollTo('top', {
          duration: 1.5,
          easing: scrollToEasing,
        });
      } catch {
        try {
          lenis.scrollTo(0, { duration: 1.5 });
        } catch {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    } else {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }

    // Track scroll to top button click
    trackEvent(EventNames.BUTTON_CLICK, {
      button_name: 'scroll_to_top',
      location: 'floating_button',
    });

    // Hide button with delay after reaching top
    setTimeout(() => {
      setIsScrolling(false);
      setShowScrollButton(false);
    }, 1200);
  };

  const isShown = showScrollButton && !isScrolling && !isCornerTaken;

  return (
    <motion.button
      type='button'
      data-snow-ledge
      onClick={scrollToTop}
      inert={!isShown}
      className='fixed right-6 bottom-6 z-40 flex size-11 cursor-pointer items-center justify-center rounded-full'
      aria-label='Scroll to top'
      initial={{ opacity: 0, scale: 0 }}
      animate={{
        opacity: isShown ? 1 : 0,
        scale: isShown ? 1 : 0,
      }}
      whileHover={{
        scale: 1.05,
        boxShadow: BUTTON_SHADOW_ACTIVE,
      }}
      whileTap={{
        scale: 0.95,
        boxShadow: BUTTON_SHADOW_ACTIVE,
      }}
      transition={BUTTON_SPRING}
      style={{
        background: BUTTON_GRADIENT,
        boxShadow: BUTTON_SHADOW,
        scale: isShown ? 1 : 0,
      }}
    >
      <svg
        className='size-6 text-white'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
        xmlns='http://www.w3.org/2000/svg'
      >
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth={2}
          d='M5 15l7-7 7 7'
        />
      </svg>
    </motion.button>
  );
}
