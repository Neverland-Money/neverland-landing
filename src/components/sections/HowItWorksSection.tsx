'use client';

import Image from 'next/image';
import { type CSSProperties, useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';

import { useReducedMotion } from '@/components/hooks/useReducedMotion';
import FadeInWhenVisible from '@/components/ui/FadeInWhenVisible';
import { SectionHeading, StarLetter } from '@/components/ui/SectionHeading';
import { StarField } from '@/components/ui/StarField';
import { EventNames, trackEvent } from '@/utils/analytics';

const STEP_TIME = 3200;

interface Step {
  title: string;
  description: string;
  /** Replaces the description in the list, which has no box for the vote. */
  listDescription?: string;
  image: string;
  /** Medallions are finished pictures; the others get a dark plate behind them. */
  plate?: 'round' | 'square';
  /** Where the picture, its number and its text go in the 1200 by 860 diagram. */
  picture: { left: number; top: number; size: number };
  number: { left: number; top: number };
  text: { left: number; top: number; width: number };
}

const STEPS: Step[] = [
  {
    title: 'Supply',
    description:
      'Deposit crypto and earn interest from borrowers. You can withdraw it later.',
    image: '/assets/images/how-it-works/supply.webp',
    picture: { left: 68, top: 42, size: 184 },
    number: { left: 74, top: 62 },
    text: { left: 10, top: 232, width: 300 },
  },
  {
    title: 'Borrow',
    description:
      'Take a loan against it, with no fixed term. Keep your Health Factor above 1.',
    image: '/assets/images/how-it-works/borrow.webp',
    picture: { left: 68, top: 454, size: 184 },
    number: { left: 74, top: 474 },
    text: { left: 20, top: 642, width: 280 },
  },
  {
    title: 'Earn DUST',
    description:
      'Supplying and borrowing both accrue DUST on top, for as long as you stay.',
    image: '/assets/images/how-it-works/dust.webp',
    plate: 'round',
    picture: { left: 464, top: 270, size: 140 },
    number: { left: 452, top: 256 },
    text: { left: 394, top: 434, width: 280 },
  },
  {
    title: 'Lock it',
    description: 'From 28 days to forever. Your veDUST arrives as a character.',
    listDescription:
      'From 28 days to forever. Your veDUST arrives as a character, with a vote.',
    image: '/assets/images/characters/pixie-1-sapphire-epic.webp',
    plate: 'square',
    picture: { left: 736, top: 250, size: 180 },
    number: { left: 716, top: 230 },
    text: { left: 696, top: 454, width: 260 },
  },
  {
    title: 'Collect USDC',
    description: 'A share of protocol revenue, every week.',
    image: '/assets/images/how-it-works/collect.webp',
    picture: { left: 990, top: 240, size: 184 },
    number: { left: 1146, top: 256 },
    text: { left: 972, top: 434, width: 220 },
  },
];

interface Trail {
  label: string;
  /** The step that lights this trail up. */
  step: number;
  left: number;
  top: number;
  width: number;
  height: number;
  path: string;
  arrow: string;
}

const TRAILS: Trail[] = [
  {
    label: 'From Supply to Borrow, as collateral',
    step: 1,
    left: 130,
    top: 346,
    width: 60,
    height: 100,
    path: 'M30 0V100',
    arrow: 'M22 92L30 101L38 92',
  },
  {
    label: 'From Supply to DUST',
    step: 2,
    left: 244,
    top: 150,
    width: 210,
    height: 160,
    path: 'M0 0C120 0 130 150 210 160',
    arrow: 'M200 151L211 160L198 165',
  },
  {
    label: 'From Borrow to DUST',
    step: 2,
    left: 244,
    top: 370,
    width: 210,
    height: 190,
    path: 'M0 190C120 190 130 10 210 0',
    arrow: 'M198 -5L211 0L201 10',
  },
  {
    label: 'From DUST to Lock',
    step: 3,
    left: 618,
    top: 320,
    width: 104,
    height: 40,
    path: 'M0 20H104',
    arrow: 'M96 12L105 20L96 28',
  },
  {
    label: 'From Lock to weekly USDC',
    step: 4,
    left: 930,
    top: 320,
    width: 70,
    height: 40,
    path: 'M0 20H70',
    arrow: 'M62 12L71 20L62 28',
  },
  {
    label: 'From Lock to your vote',
    step: 3,
    left: 806,
    top: 126,
    width: 40,
    height: 92,
    path: 'M20 92V0',
    arrow: 'M12 8L20 -1L28 8',
  },
  {
    label: 'From weekly USDC to your wallet',
    step: 4,
    left: 1062,
    top: 126,
    width: 40,
    height: 126,
    path: 'M20 126V0',
    arrow: 'M12 8L20 -1L28 8',
  },
  {
    label: 'From weekly USDC back to Borrow, repaying the loan',
    step: 4,
    left: 244,
    top: 560,
    width: 838,
    height: 250,
    path: 'M838 0C838 250 560 236 360 224C180 212 100 120 0 30',
    arrow: 'M3 42L-1 29L12 32',
  },
];

// What the vote and the weekly USDC lead to
const OUTCOMES = [
  { text: 'Vote on what’s next', left: 736, top: 66, width: 180, height: 56 },
  {
    text: 'Keep it in your wallet',
    left: 992,
    top: 66,
    width: 180,
    height: 56,
  },
  {
    text: 'Or let it repay your loan for you',
    left: 500,
    top: 752,
    width: 270,
    height: 60,
  },
];

/** The thin line and the dots flowing along it. */
const TRAIL_LINE = 'fill-none stroke-[#be8cff]/45 stroke-2';
const TRAIL_DOTS =
  'fill-none stroke-[#e9c8ff] stroke-4 [stroke-dasharray:0.1_15] [stroke-linecap:round] drop-shadow-[0_0_2px_#c04cff] motion-safe:animate-flow';

function getPictureStyle({ plate }: Step, isActive: boolean) {
  if (!plate) {
    return `rounded-full ${
      isActive
        ? 'drop-shadow-[0_0_16px_rgba(190,90,255,0.75)]'
        : 'drop-shadow-[0_0_8px_rgba(114,0,214,0.35)]'
    }`;
  }
  return `before:absolute before:-inset-2.5 before:rounded-[inherit] before:border before:bg-[#050212] before:transition-[box-shadow,border-color] before:duration-500 ${
    plate === 'round' ? 'rounded-full' : 'rounded-[22px]'
  } ${
    isActive
      ? 'before:border-[#d67bff] before:shadow-[0_0_26px_1px_rgba(177,60,255,0.5)]'
      : 'before:border-[#530ee3] before:shadow-[0_0_16px_rgba(114,0,214,0.28)]'
  }`;
}

function Diagram({
  activeStep,
  onSelect,
}: {
  activeStep: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className='relative mx-auto mt-14 h-215 w-300 max-[1260px]:hidden'>
      {TRAILS.map(({ label, step, path, arrow, ...box }) => (
        <svg
          key={label}
          role='img'
          aria-label={label}
          viewBox={`0 0 ${box.width} ${box.height}`}
          className={`pointer-events-none absolute overflow-visible transition-opacity duration-500 ${
            activeStep === step ? '' : 'opacity-72'
          }`}
          style={box}
        >
          <path d={path} className={TRAIL_LINE} />
          <path d={path} className={TRAIL_DOTS} />
          <path
            d={arrow}
            className='fill-none stroke-[#e9c8ff] stroke-3 [stroke-linecap:round] [stroke-linejoin:round]'
          />
        </svg>
      ))}

      {STEPS.map((step, index) => {
        const { title, description, image, plate, picture, number, text } =
          step;
        const isActive = activeStep === index;
        const pictureBox: CSSProperties = {
          left: picture.left,
          top: picture.top,
          width: picture.size,
          height: picture.size,
        };
        return (
          <div key={title}>
            <button
              type='button'
              onClick={() => onSelect(index)}
              aria-pressed={isActive}
              aria-label={`Step ${index + 1}, ${title}`}
              className={`absolute cursor-pointer transition-[filter] duration-500 ${getPictureStyle(step, isActive)}`}
              style={pictureBox}
            >
              <Image
                src={image}
                alt=''
                width={picture.size}
                height={picture.size}
                className={`relative size-full ${plate === 'square' ? 'rounded-2xl' : ''}`}
              />
            </button>
            <span
              aria-hidden='true'
              className='font-cinzel pointer-events-none absolute z-2 flex size-9 items-center justify-center rounded-full border border-white bg-[#050212] text-base'
              style={number}
            >
              {index + 1}
            </span>
            <div
              className={`absolute text-center transition-opacity duration-600 ${isActive ? '' : 'opacity-86'}`}
              style={text}
            >
              <h3 className='font-cinzel text-2xl leading-[1.15] font-normal uppercase'>
                {title}
              </h3>
              <p className='mt-1.5 text-base leading-[1.45] text-pretty text-[#d9d0ee]'>
                {description}
              </p>
            </div>
          </div>
        );
      })}

      <p className='absolute top-96 left-44 text-base leading-[1.4] font-semibold text-[#e9c8ff]'>
        as collateral
      </p>
      {OUTCOMES.map(({ text, ...box }) => (
        <p
          key={text}
          className='absolute flex items-center justify-center rounded-3xl border border-[#d67bff]/55 bg-[#402262] text-center text-base leading-tight font-semibold'
          style={box}
        >
          {text}
        </p>
      ))}
    </div>
  );
}

/** The same steps on screens too narrow for the diagram. */
const StepList = () => (
  <ol className='mx-auto mt-14 max-w-140 min-[1260px]:hidden'>
    {STEPS.map(
      ({ title, description, listDescription, image, plate }, index) => (
        <li
          key={title}
          className='relative grid grid-cols-[94px_1fr] gap-5.5 pb-10'
        >
          {index < STEPS.length - 1 && (
            <svg
              aria-hidden='true'
              className='absolute top-24 left-10.5 h-[calc(100%-96px)] w-2.5'
            >
              <line x1='5' x2='5' y1='0' y2='100%' className={TRAIL_LINE} />
              <line x1='5' x2='5' y1='0' y2='100%' className={TRAIL_DOTS} />
            </svg>
          )}
          <div
            className={`flex size-23.5 items-center justify-center rounded-full ${
              plate ? 'border border-[#530ee3] bg-[#050212]' : ''
            }`}
          >
            <Image
              src={image}
              alt=''
              width={112}
              height={112}
              className={`max-w-none shrink-0 ${plate ? 'size-16' : 'size-28'} ${plate === 'square' ? 'rounded-[10px]' : ''}`}
            />
          </div>
          <div>
            <h3 className='font-cinzel text-2xl leading-[1.15] font-normal uppercase'>
              {index + 1}. {title}
            </h3>
            <p className='mt-1.5 text-[17px] leading-[1.4] text-pretty text-[#d9d0ee]'>
              {listDescription ?? description}
            </p>
          </div>
        </li>
      ),
    )}
    <li className='rounded-[20px] border border-[#d67bff]/55 bg-[#402262] px-5.5 py-4.5 text-lg leading-[1.4] font-semibold'>
      Keep the USDC, or let it repay your loan for you.
    </li>
  </ol>
);

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);
  const [hasChosen, setHasChosen] = useState(false);
  const isStill = useReducedMotion();
  const { ref, inView } = useInView();
  const isRotating = inView && !isStill && !hasChosen;

  useEffect(() => {
    if (!isRotating) return;
    const interval = setInterval(
      () => setActiveStep((step) => (step + 1) % STEPS.length),
      STEP_TIME,
    );
    return () => clearInterval(interval);
  }, [isRotating]);

  const selectStep = (index: number) => {
    setHasChosen(true);
    setActiveStep(index);
    trackEvent(EventNames.BUTTON_CLICK, {
      button_name: 'how_it_works_step',
      button_text: STEPS[index].title,
      button_location: 'how_it_works_section',
    });
  };

  return (
    <section
      ref={ref}
      className='relative overflow-hidden bg-[radial-gradient(ellipse_52%_34%_at_50%_48%,rgba(83,14,227,0.09),rgba(4,2,17,0))] py-14 md:pt-32.5 md:pb-30'
    >
      <StarField />
      <div className='relative mx-auto max-w-7xl px-5'>
        <FadeInWhenVisible y={20}>
          <SectionHeading aria-label='How it works'>
            <span aria-hidden='true'>
              How it{' '}
              <span className='whitespace-nowrap'>
                w
                <StarLetter left={0.436} top={0.483}>
                  o
                </StarLetter>
                rks
              </span>
            </span>
          </SectionHeading>
          <p className='mx-auto mt-3 max-w-107.5 text-center text-lg leading-[1.4]'>
            Follow the pixie dust, from your first deposit to a loan that pays
            itself back.
          </p>
        </FadeInWhenVisible>
        <FadeInWhenVisible y={20} amount={0.05}>
          <Diagram activeStep={activeStep} onSelect={selectStep} />
          <StepList />
        </FadeInWhenVisible>
      </div>
    </section>
  );
}
