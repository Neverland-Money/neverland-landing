import type { ComponentProps } from 'react';

import { StarIcon } from '@/components/ui/StarIcon';

/** The large title that opens a section of the home page. */
export const SectionHeading = ({
  className = 'text-center',
  ...props
}: ComponentProps<'h2'>) => (
  <h2
    className={`font-cinzel text-[clamp(36px,4.2vw,60px)] leading-[1.1] font-normal text-balance text-white uppercase ${className}`}
    {...props}
  />
);

interface StarLetterProps {
  children: string;
  /** Where the star's center sits, in em, so it follows the letter's size. */
  left: number;
  top: number;
}

/** A heading's letter with a small star inside it. */
export const StarLetter = ({ children, left, top }: StarLetterProps) => (
  <span className='relative inline-block'>
    {children}
    <StarIcon
      className='absolute size-[0.4em] max-w-none -translate-1/2'
      style={{ left: `${left}em`, top: `${top}em` }}
    />
  </span>
);
