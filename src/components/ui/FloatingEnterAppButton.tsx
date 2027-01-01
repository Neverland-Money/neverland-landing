'use client';

import { motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import {
  BUTTON_GRADIENT,
  BUTTON_SHADOW,
  BUTTON_SHADOW_ACTIVE,
  BUTTON_SPRING,
} from '@/components/ui/buttonStyles';
import { StarIcon } from '@/components/ui/StarIcon';
import { EventNames, trackEvent } from '@/utils/analytics';
import { APP_URL } from '@/utils/links';

export function FloatingEnterAppButton() {
  // The hero has its own button, and its revenue card may reach this corner
  const [isPastHero, setIsPastHero] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('hero');
    if (!hero) return;

    // Past means out of the lowest 30% of the window, however short that is.
    // Browsers take this percentage from its height, although the spec does not.
    const observer = new IntersectionObserver(
      (news) => setIsPastHero(!news[news.length - 1].isIntersecting),
      { rootMargin: '-70% 0px 0px' },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const handleClick = () => {
    trackEvent(EventNames.BUTTON_CLICK, {
      button_name: 'enter_app',
      button_text: 'App',
      button_location: 'floating_button',
    });
  };

  return (
    <Link
      href={APP_URL}
      target='_blank'
      rel='noopener noreferrer'
      aria-label='Enter Neverland App'
      className={`fixed bottom-6 left-6 z-40 hidden rounded-full transition-[opacity,visibility] duration-300 md:block ${isPastHero ? '' : 'invisible opacity-0'}`}
      onClick={handleClick}
    >
      <motion.div
        tabIndex={-1} // The link or button around it takes the focus
        data-snow-ledge
        className='flex h-11 items-center gap-2 rounded-full px-4 text-white'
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
        }}
      >
        <StarIcon width={18} height={18} />
        <span className='font-cinzel text-sm leading-none font-bold text-white/90'>
          App
        </span>
        <StarIcon width={18} height={18} />
      </motion.div>
    </Link>
  );
}
