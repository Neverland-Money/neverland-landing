'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import FadeInWhenVisible from '@/components/ui/FadeInWhenVisible';
import { StarIcon } from '@/components/ui/StarIcon';

const SupplyAssetsIcon = () => (
  <Image
    src='/assets/images/how-it-works/supply.svg'
    alt=''
    width={28}
    height={28}
    className='size-7'
  />
);
const BorrowIcon = () => (
  <Image
    src='/assets/images/how-it-works/borrow.svg'
    alt=''
    width={28}
    height={28}
    className='size-7'
  />
);
const GlobeIcon = () => (
  <Image
    src='/assets/images/how-it-works/globe.svg'
    alt=''
    width={28}
    height={28}
    className='size-7'
  />
);

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(1);
  const [viewportWidth, setViewportWidth] = useState(0); // 0 until mounted
  const mounted = viewportWidth > 0;
  const isMobile = viewportWidth < 1024; // Below the lg breakpoint
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const timelineRef = useRef<HTMLDivElement>(null);

  // Read the width after mounting, to prevent a hydration mismatch. Every resize
  // renders again, which is what moves the traveling icon to its step's new place
  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const steps = [
    {
      number: 1,
      title: 'Supply Assets',
      description:
        "Deposit your crypto assets to Neverland's lending pools and earn interest and rewards passively.",
      side: 'right',
    },
    {
      number: 2,
      title: 'Borrow Funds',
      description:
        'Unlock instant loans using your crypto assets as collateral, with no set repayment terms, low rates, and full liquidity access as long as your position remains healthy.',
      side: 'left',
    },
    {
      number: 3,
      title: 'Earn Rewards',
      description:
        'Get DUST rewards for your activity. Supply, borrow, or engage with the platform and earn valuable tokens in return.',
      side: 'right',
    },
    {
      number: 4,
      title: 'Governance',
      description:
        'Help shape the future of Neverland. Vote on proposals and play a key part in the decision-making process.',
      side: 'left',
    },
  ];

  const getCurrentTravelingIcon = () => {
    switch (activeStep) {
      case 1:
        return <SupplyAssetsIcon />;
      case 2:
        return <BorrowIcon />;
      case 3:
        return <StarIcon />;
      default:
        return <GlobeIcon />;
    }
  };

  const getStepPosition = (index: number): number => {
    const stepEl = stepRefs.current[index];
    const tlEl = timelineRef.current;

    // Fallback for initial positioning when DOM isn't ready
    if (!stepEl || !tlEl) {
      if (isMobile) {
        // Calculate initial position for mobile
        let cumulativeHeight = 0;
        for (let i = 0; i < index; i++) {
          const stepHeight = activeStep === i + 1 ? 300 : 80;
          cumulativeHeight += stepHeight;
        }
        const targetStepHeight = activeStep === index + 1 ? 300 : 80;
        cumulativeHeight += targetStepHeight / 4;
        return cumulativeHeight - 40;
      }
      // Desktop fallback: estimate based on step index
      return index * 240 + 120; // Approximate desktop spacing
    }

    if (isMobile) {
      // On mobile, calculate position based on known step heights
      // instead of getBoundingClientRect since we have variable heights
      let cumulativeHeight = 0;

      // Calculate cumulative height up to the target step
      for (let i = 0; i < index; i++) {
        // Each inactive step is 80px, active step is 300px
        const stepHeight = activeStep === i + 1 ? 300 : 80;
        cumulativeHeight += stepHeight;
      }

      // Add a quarter of the target step height
      const targetStepHeight = activeStep === index + 1 ? 300 : 80;
      cumulativeHeight += targetStepHeight / 4;

      // Apply a small offset for visual centering
      return cumulativeHeight - 40;
    }

    // getBoundingClientRect() is always relative to the viewport,
    // so subtract the timeline's top to get a container-relative value.
    const stepRect = stepEl.getBoundingClientRect();
    const tlRect = tlEl.getBoundingClientRect();

    // Compute vertical center of the step, relative to the top of timelineRef
    const midOfStep = stepRect.top + stepRect.height / 2 - tlRect.top;

    // Desktop: use original offset
    return midOfStep - 120;
  };

  // Snap activeStep to any step whose center crosses the viewport middle
  useEffect(() => {
    if (!mounted) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = stepRefs.current.indexOf(
              entry.target as HTMLDivElement,
            );
            if (idx !== -1) {
              setActiveStep(idx + 1);
            }
          }
        });
      },
      {
        root: null,
        // Mobile: Use smaller margin since steps are closer together
        // Desktop: Use original larger margin
        rootMargin: isMobile ? '-40% 0px -40% 0px' : '-50% 0px -50% 0px',
        threshold: 0,
      },
    );

    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    const currentStepRefs = stepRefs.current;

    return () => {
      currentStepRefs.forEach((el) => {
        if (el) observer.unobserve(el);
      });
    };
  }, [mounted, isMobile]);

  const renderTimelineStep = (step: (typeof steps)[0]) => {
    const { number, title, description, side } = step;
    const isActive = activeStep === number;

    return (
      // Mobile: Only active card, fixed height; Desktop: original layout
      <div
        className={`relative flex items-center justify-center lg:min-h-60 ${isActive ? 'h-75' : 'h-20'} lg:h-auto`}
      >
        {/* Mobile version: only show card for active step, centered */}
        <div className='flex w-full flex-col items-center lg:hidden'>
          <div className='flex size-10 items-center justify-center rounded-full border border-white bg-[#050212]'>
            <span className='font-cinzel text-base font-normal text-white'>
              {number}
            </span>
          </div>
          {isActive && (
            <div className='mt-6 flex w-full justify-center px-2'>
              <div
                data-snow-ledge
                className='relative top-7 flex flex-col items-center gap-2 rounded-2xl border border-white/20'
                style={{
                  width: 328,
                  padding: '16px 8px',
                  background: 'rgba(50,2,99,0.75)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)', // Safari before 18
                }}
              >
                <div
                  style={{
                    width: '100%',
                    opacity: 1,
                    transition: 'opacity 0.8s ease-in-out',
                  }}
                >
                  <h3 className='font-cinzel mb-2 text-center text-xl leading-tight font-normal text-white uppercase'>
                    {title}
                  </h3>
                  <p className='font-quicksand text-center text-sm leading-relaxed font-normal text-white'>
                    {description}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
        {/* Desktop version: always show all step content in row layout */}
        <div className='relative mx-auto hidden w-full max-w-4xl lg:block'>
          <div
            className={`flex min-h-60 items-start gap-8 lg:gap-16 ${
              side === 'left' ? 'flex-row' : 'flex-row-reverse'
            }`}
          >
            <div
              className={`max-w-sm flex-1 lg:max-w-md ${
                side === 'left' ? 'text-right' : 'text-left'
              }`}
              style={{
                opacity: isActive ? 1 : 0.7,
                transition: 'opacity 0.8s ease-in-out',
              }}
            >
              <h3 className='font-cinzel mb-2 text-xl leading-tight font-normal text-white uppercase lg:text-2xl'>
                {title}
              </h3>
              <p className='font-quicksand text-sm leading-relaxed font-normal text-white/60 lg:text-base'>
                {description}
              </p>
            </div>
            <div className='relative z-10 shrink-0'>
              <div className='flex size-8 items-center justify-center rounded-full border border-white bg-[#050212]'>
                <span className='font-cinzel text-base font-normal text-white'>
                  {number}
                </span>
              </div>
            </div>
            <div className='max-w-sm flex-1 lg:max-w-md' />
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className='relative overflow-hidden px-4 py-20 lg:px-8 lg:py-45'>
      <div className='mx-auto max-w-6xl'>
        {/* Header */}
        <FadeInWhenVisible y={20}>
          <div className='relative mx-auto mb-16 max-w-125 text-center lg:mb-40'>
            <div className='relative inline-block'>
              <h2 className='font-cinzel mb-3 text-4xl leading-tight font-normal text-white uppercase lg:text-6xl'>
                How it w
                <span className='relative inline-block'>
                  o
                  <span className='absolute top-[47%] left-[51%] -translate-1/2 transform'>
                    <StarIcon />
                  </span>
                </span>
                rks
              </h2>
            </div>
            <p className='font-quicksand mx-auto max-w-75 text-lg leading-relaxed font-normal text-white lg:max-w-96.25'>
              Navigate the magical world of DeFi with our simple step-by-step
              process.
            </p>
          </div>
        </FadeInWhenVisible>

        {/* Timeline */}
        <div className='relative' ref={timelineRef}>
          {/* Timeline line with fade effect */}
          <div
            className='absolute -top-16 left-1/2 w-1.5 -translate-x-1/2 transform'
            style={{ height: 'calc(100% + 64px)' }}
          >
            <div className='size-full bg-white opacity-70' />
            {/* Fade overlay at the top */}
            <div className='absolute top-0 left-0 h-32 w-full bg-linear-to-b from-[#050212] to-transparent' />
            {/* Fade overlay at the bottom */}
            <div className='absolute bottom-0 left-0 h-32 w-full bg-linear-to-t from-[#050212] to-transparent' />
          </div>

          {/* Traveling icon */}
          <div
            className='absolute left-1/2 z-20'
            style={{
              top: mounted ? `${getStepPosition(activeStep - 1)}px` : '0px',
              transform: 'translateX(-50%)',
              transition: 'top 0.3s ease',
            }}
          >
            <div className='relative size-20 rounded-full border border-[#530ee3] bg-[#050212] shadow-[0_0_36px_#7200d6]'>
              <div className='absolute top-4.25 left-4.25 flex size-11 items-center justify-center rounded-full bg-linear-to-b from-[#d132e0] to-[#530ee3] shadow-[0_0_60px_rgba(114,0,214,0.60)]'>
                {getCurrentTravelingIcon()}
              </div>
            </div>
          </div>

          {/* Steps */}
          <div className='relative z-10 flex w-full flex-col items-center'>
            {steps.map((step) => (
              <div
                key={step.number}
                ref={(el) => {
                  stepRefs.current[step.number - 1] = el;
                }}
                className='step-container'
              >
                {renderTimelineStep(step)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
