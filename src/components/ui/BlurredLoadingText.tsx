'use client';

import { motion } from 'motion/react';

interface BlurredLoadingTextProps {
  text: string;
  className?: string;
  duration?: number;
  isLoading?: boolean;
}

export const BlurredLoadingText = ({
  text,
  className = '',
  duration = 1.8,
  isLoading = true,
}: BlurredLoadingTextProps) => {
  if (!isLoading) {
    return <span className={className}>{text}</span>;
  }

  return (
    <>
      {/* Only for the eye: a screen reader would read it as a real figure */}
      <motion.span
        aria-hidden='true'
        className={className}
        initial={{
          filter: 'blur(9px)',
          opacity: 1,
        }}
        animate={{
          filter: ['blur(9px)', 'blur(10px)', 'blur(9px)'],
          opacity: [0.9, 1, 0.9],
        }}
        transition={{
          duration: duration,
          repeat: Number.POSITIVE_INFINITY,
          ease: 'easeInOut',
        }}
      >
        {text}
      </motion.span>
      <span className='sr-only'>Not available yet</span>
    </>
  );
};
