import Image from 'next/image';
import type { ReactNode } from 'react';

import FadeInWhenVisible from '@/components/ui/FadeInWhenVisible';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StarIcon } from '@/components/ui/StarIcon';
import { DOCS_URL } from '@/utils/links';

const AUDITS_URL = 'https://github.com/Neverland-Money/security-audits';

interface SecurityCardProps {
  title: string;
  href: string;
  /** Names the link for screen readers, since both cards say "Learn More". */
  linkLabel: string;
  background: string;
  flipFrame?: boolean;
  symbol: ReactNode;
  children: ReactNode;
}

const SecurityCard = ({
  title,
  href,
  linkLabel,
  background,
  flipFrame = false,
  symbol,
  children,
}: SecurityCardProps) => (
  <article
    data-snow-ledge
    className={`relative flex items-center justify-center overflow-hidden rounded-2xl border border-[#402262] text-center md:min-h-102.5 ${background}`}
  >
    <Image
      src='/assets/images/features/frame-wide.webp'
      alt=''
      fill
      sizes='(max-width: 1023px) 100vw, 600px'
      className={`object-fill ${flipFrame ? '-scale-x-100' : ''}`}
    />
    <div className='relative max-w-md px-8.5 py-13 md:py-16'>
      {symbol}
      <h3 className='font-cinzel mt-2.5 text-[26px] leading-[1.15] font-normal text-balance uppercase'>
        {title}
      </h3>
      <p className='mx-auto mt-2.5 mb-3.5 max-w-95 text-[17px] leading-[1.4] text-pretty text-[#d9d0ee]'>
        {children}
      </p>
      <a
        href={href}
        target='_blank'
        rel='noopener noreferrer'
        aria-label={linkLabel}
        className='font-merriweather inline-flex min-h-11 items-center gap-1.5 text-base transition hover:text-purple-300 hover:brightness-125'
      >
        <StarIcon className='size-7' />
        Learn More
        <StarIcon className='size-7' />
      </a>
    </div>
  </article>
);

const AuditorLink = ({
  href,
  children,
}: {
  href: string;
  children: string;
}) => (
  <a
    href={href}
    target='_blank'
    rel='noopener noreferrer'
    className='font-semibold text-white underline underline-offset-4 transition-colors hover:text-purple-300'
  >
    {children}
  </a>
);

const ClockFace = () => (
  <svg
    aria-hidden='true'
    viewBox='0 0 80 80'
    className='mx-auto size-19 fill-none stroke-[#e9c8ff] stroke-3'
    strokeLinecap='round'
  >
    <circle cx='40' cy='40' r='36' />
    <path d='M40 10V15M40 65V70M10 40H15M65 40H70M40 20V40L54 48' />
  </svg>
);

export default function SecuritySection() {
  return (
    <section className='mx-auto max-w-7xl px-5 py-14 md:pt-27.5 md:pb-30'>
      <FadeInWhenVisible y={20}>
        <SectionHeading className='mx-auto max-w-134.75 text-center'>
          Lost Boys’ Safeguard
        </SectionHeading>
        <p className='mx-auto mt-3 mb-9 max-w-81.5 text-center text-lg leading-[1.4] md:mb-20'>
          Our smart contracts have undergone rigorous audits to ensure the
          highest level of security
        </p>
      </FadeInWhenVisible>
      <FadeInWhenVisible y={20} amount={0.05}>
        <div className='grid gap-5 md:gap-10 lg:grid-cols-2'>
          <SecurityCard
            title='Audit reports'
            href={AUDITS_URL}
            linkLabel='Learn more about the audit reports'
            background='bg-[#2a0a5e]'
            symbol={
              <p className='font-cinzel text-[76px] leading-none text-[#e9c8ff]'>
                11
              </p>
            }
          >
            <AuditorLink href='https://sherlock.xyz'>Sherlock</AuditorLink> and{' '}
            <AuditorLink href='https://composable-security.com'>
              Composable Security
            </AuditorLink>{' '}
            reviewed our contracts.{' '}
            <AuditorLink href='https://www.openzeppelin.com'>
              OpenZeppelin
            </AuditorLink>
            ,{' '}
            <AuditorLink href='https://www.trailofbits.com'>
              Trail of Bits
            </AuditorLink>{' '}
            and others covered the Aave V3 code we build on.
          </SecurityCard>
          <SecurityCard
            title='The 24-hour rule'
            href={`${DOCS_URL}security`}
            linkLabel='Learn more about the 24-hour rule'
            background='bg-[#210a68]'
            flipFrame
            symbol={<ClockFace />}
          >
            In the main market, governance changes wait at least 24h before they
            take effect. Risk settings, such as caps and interest rates, wait at
            least 1h.
          </SecurityCard>
        </div>
      </FadeInWhenVisible>
    </section>
  );
}
