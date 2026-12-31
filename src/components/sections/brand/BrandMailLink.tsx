import type { ReactNode } from 'react';

export function BrandMailLink({ children }: { children: ReactNode }) {
  return (
    <a
      href='mailto:brand@neverland.money'
      className='text-pink-200 transition-colors hover:text-pink-300'
    >
      {children}
    </a>
  );
}
