'use client';

import Image from 'next/image';
import type { ReactNode } from 'react';

import { BlurredLoadingText } from '@/components/ui/BlurredLoadingText';
import FadeInWhenVisible from '@/components/ui/FadeInWhenVisible';
import { SectionHeading } from '@/components/ui/SectionHeading';
import {
  formatNumber,
  hasStatValue,
  useUserbaseContext,
} from '@/lib/UserbaseContext';

interface FeatureCardProps {
  title: string;
  description: string;
  /** A line of proof under the description. */
  note: ReactNode;
  flipFrame?: boolean;
  children: ReactNode;
}

function FeatureCard({
  title,
  description,
  note,
  flipFrame = false,
  children,
}: FeatureCardProps) {
  return (
    <article
      data-snow-ledge
      className='relative flex items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-[#26084e]/62 md:min-h-140'
    >
      <Image
        src='/assets/images/features/frame.webp'
        alt=''
        fill
        sizes='(max-width: 1023px) 100vw, 516px'
        className={`object-fill ${flipFrame ? '-scale-x-100' : ''}`}
      />
      {/* The wide padding keeps the text clear of the frame's ornaments */}
      <div className='relative w-full max-w-112.5 px-14.5 py-16 text-center max-[375px]:px-11 md:py-24'>
        <div className='flex h-35 flex-col justify-center'>{children}</div>
        <h3 className='font-cinzel mt-8.5 text-[28px] leading-[1.15] font-normal text-balance uppercase'>
          {title}
        </h3>
        <p className='mt-2.5 text-lg leading-normal text-pretty text-[#e9e1f8]'>
          {description}
        </p>
        <p className='mt-4.5 text-lg leading-[1.4] font-bold'>{note}</p>
      </div>
    </article>
  );
}

// The debt left after each week, as bars that shrink to a star
const DEBT_BARS = [106, 92, 76, 59, 41, 23];

const ShrinkingLoan = () => (
  <svg
    role='img'
    aria-label='A loan that gets smaller every week'
    viewBox='0 0 260 130'
    className='mx-auto h-35 w-full max-w-67.5'
  >
    <defs>
      <linearGradient id='loan-bar' x1='0' y1='0' x2='0' y2='1'>
        <stop offset='0' stopColor='#e05bf0' />
        <stop offset='1' stopColor='#5b21e8' />
      </linearGradient>
    </defs>
    {DEBT_BARS.map((height, index) => (
      <rect
        key={height}
        x={4 + index * 37}
        y={126 - height}
        width='26'
        height={height}
        rx='6'
        fill='url(#loan-bar)'
      />
    ))}
    <path
      d='M239 94C239.6 107 243 110.4 256 111C243 111.6 239.6 115 239 128C238.4 115 235 111.6 222 111C235 110.4 238.4 107 239 94Z'
      fill='#fff'
    />
  </svg>
);

/** For stablecoins in the main market. Keep them equal to its limits on chain. */
const BORROW_LIMITS = [
  { label: 'Standard', limit: '85%', className: 'bg-[#5b2aa8]' },
  {
    label: 'E-Mode',
    limit: '93%',
    className:
      'bg-linear-to-r from-[#5b21e8] to-[#c02fd0] shadow-[0_0_26px_rgba(192,47,208,0.7)]',
  },
];

const BorrowLimits = () => (
  <div
    role='img'
    aria-label='In the main market, stablecoins borrow up to 85 percent normally and 93 percent in E-Mode'
    className='flex flex-col gap-3.5 text-base font-bold'
  >
    {BORROW_LIMITS.map(({ label, limit, className }) => (
      <div key={label} className='h-13 rounded-xl bg-white/14'>
        <div
          className={`flex h-full items-center justify-between rounded-xl px-3.5 ${className}`}
          style={{ width: limit }}
        >
          <span>{label}</span>
          <span>{limit}</span>
        </div>
      </div>
    ))}
  </div>
);

export default function FeaturesSection() {
  const { data, loading } = useUserbaseContext();
  const repayments = data?.totalSelfRepayCount;
  const hasRepayments = hasStatValue(repayments);

  return (
    <section className='relative overflow-hidden'>
      <Image
        src='/assets/images/features/background.webp'
        alt=''
        fill
        sizes='(max-width: 767px) 250vw, 100vw'
        className='object-cover'
      />
      <div className='absolute inset-0 bg-[linear-gradient(0deg,#040211_0%,rgba(5,2,18,0)_15%,rgba(5,2,18,0)_60%,#040211_100%)]' />

      <div className='relative mx-auto max-w-7xl px-5 py-14 md:pt-36 md:pb-37.5'>
        <FadeInWhenVisible y={20}>
          <SectionHeading>Key Features</SectionHeading>
          <p className='mx-auto mt-3 mb-9 max-w-90 text-center text-lg leading-[1.4] md:mb-18'>
            Lending you know, with a little magic in how the loans behave.
          </p>
        </FadeInWhenVisible>

        <FadeInWhenVisible y={20} amount={0.05}>
          <div className='mx-auto grid max-w-265 gap-5 md:gap-7 lg:grid-cols-2'>
            <FeatureCard
              title='Self-Repaying Loans'
              description='Point some or all of your weekly USDC rewards at your debt and watch it shrink without lifting a finger.'
              note={
                <>
                  <BlurredLoadingText
                    text={
                      hasRepayments ? formatNumber(Number(repayments)) : '0,000'
                    }
                    isLoading={loading || !hasRepayments}
                  />{' '}
                  repayments so far
                </>
              }
            >
              <ShrinkingLoan />
            </FeatureCard>
            <FeatureCard
              title='Efficiency Mode'
              description='Borrow more when your collateral and your loan move together, like one stablecoin against another.'
              note='Several modes in the main market'
              flipFrame
            >
              <BorrowLimits />
            </FeatureCard>
          </div>
        </FadeInWhenVisible>
      </div>
    </section>
  );
}
