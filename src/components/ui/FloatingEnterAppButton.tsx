'use client';

import { motion } from 'motion/react';
import Link from 'next/link';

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
      className='fixed bottom-6 left-6 z-40 hidden md:block'
      onClick={handleClick}
    >
      <motion.div
        data-snow-ledge
        className='flex h-10 items-center gap-2 rounded-full px-3.5 text-white'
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
