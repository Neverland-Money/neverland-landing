'use client';

import Image from 'next/image';
import Link from 'next/link';
import { type CSSProperties, useEffect, useState } from 'react';

import ActionButton from '@/components/ui/ActionButton';
import FadeInWhenVisible from '@/components/ui/FadeInWhenVisible';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { tideCountdown } from '@/lib/tides';
import { useUserbaseContext } from '@/lib/UserbaseContext';
import { EventNames, trackEvent } from '@/utils/analytics';
import { APP_URL, DISCORD_URL, DOCS_URL } from '@/utils/links';

// With shorter ranks for phones, where all four share a row
const GROUPS = [
  {
    winners: 50,
    ranks: 'Ranks 1 to 100',
    short: 'Ranks\n1–100',
    color: '#ffd98a',
  },
  {
    winners: 25,
    ranks: 'Ranks 101 to 200',
    short: 'Ranks\n101–200',
    color: '#ff9fd6',
  },
  {
    winners: 15,
    ranks: 'Ranks 201 to 300',
    short: 'Ranks\n201–300',
    color: '#b58cff',
  },
  {
    winners: 10,
    ranks: 'Rank 301 and below',
    short: 'Rank\n301+',
    color: '#7fc4ff',
  },
];

const FOOTER_LINKS = [
  { label: 'Documentation', href: DOCS_URL },
  { label: 'Brand Guide', href: '/brand' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms of Service', href: '/terms-of-service' },
];

const CENTER = 310;
const RADII = [252, 288]; // The stars alternate between two rings

// One star per winner, clockwise from the top
const STARS = GROUPS.flatMap(({ winners, color }, group) =>
  Array.from({ length: winners }, () => ({ group, color })),
).map((star, index, { length }) => {
  const angle = (index / length) * 2 * Math.PI - Math.PI / 2;
  const radius = RADII[index % RADII.length];
  const x = (CENTER + radius * Math.cos(angle)).toFixed(1);
  const y = (CENTER + radius * Math.sin(angle)).toFixed(1);
  return { ...star, position: `translate(${x} ${y})` };
});

const STAR_PATH =
  'M0 -11C.4 -2.6 2.6 -.4 11 0C2.6 .4 .4 2.6 0 11C-.4 2.6 -2.6 .4 -11 0C-2.6 -.4 -.4 -2.6 0 -11Z';

/**
 * A Tide ends around the full moon, so this counts to when the current one
 * does. In the browser only, so the server's clock never shows.
 */
function MoonCountdown() {
  const { tideEnds } = useUserbaseContext();
  const [countdown, setCountdown] = useState<ReturnType<
    typeof tideCountdown
  > | null>(null);

  useEffect(() => {
    if (!tideEnds) return;
    const update = () => setCountdown(tideCountdown(tideEnds, Date.now()));
    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, [tideEnds]);

  return (
    <div
      aria-hidden={!countdown}
      className={`absolute inset-0 flex flex-col items-center justify-center text-center transition-opacity duration-500 ${countdown ? '' : 'opacity-0'}`}
    >
      <p className='leading-[1.4] font-semibold md:text-lg'>
        Next full moon in
      </p>
      <p className='font-cinzel mt-0.5 text-[clamp(50px,7vw,88px)] leading-none'>
        {countdown?.value ?? 0}
      </p>
      <p className='font-cinzel mt-1 text-[clamp(18px,2vw,24px)] leading-[1.4] uppercase'>
        {countdown?.unit ?? 'days'}
      </p>
    </div>
  );
}

/** The moonlight of the app's veDUST card: this part shines from behind. */
const MoonGlow = () => (
  <div aria-hidden='true' className='absolute inset-[18.5%]'>
    <div className='motion-safe:animate-breathe absolute inset-[-34%] rounded-full bg-[radial-gradient(ellipse_at_50%_54%,rgba(92,128,255,0.38),rgba(116,104,255,0.24)_28%,rgba(152,81,255,0.16)_54%,transparent_78%)] blur-[44px] md:blur-[80px]' />
    <div className='motion-safe:animate-breathe absolute inset-x-[-44%] top-[42%] bottom-[-30%] rounded-full bg-[radial-gradient(ellipse_at_50%_18%,rgba(90,162,255,0.16),rgba(129,88,255,0.15)_36%,transparent_76%)] blur-[58px] [animation-delay:-2.6s] md:blur-[100px]' />
    <div className='absolute inset-x-0 top-[18%] bottom-[-2%] rounded-full bg-[radial-gradient(ellipse_at_50%_78%,rgba(79,110,255,0.3),rgba(126,124,255,0.18)_42%,transparent_74%)] blur-3xl' />
  </div>
);

/** And this part blooms over its lower half. */
const MoonBloom = () => (
  <div aria-hidden='true' className='absolute inset-[18.5%]'>
    <div className='absolute inset-x-[4%] top-[26%] bottom-[-4%] rounded-full bg-[radial-gradient(ellipse_at_50%_80%,rgba(100,116,255,0.36),rgba(100,116,255,0.16)_45%,transparent_79%)] blur-3xl' />
    <div className='absolute inset-x-[12%] top-[48%] bottom-[1%] rounded-full bg-[radial-gradient(ellipse_at_50%_83%,rgba(100,116,255,0.44),transparent_72%)] blur-2xl' />
    <div className='absolute inset-x-[18%] top-[58%] bottom-[8%] rounded-full bg-[radial-gradient(ellipse_at_50%_86%,rgba(79,110,255,0.4),rgba(126,124,255,0.16)_48%,transparent)] blur-xl' />
    <div className='absolute inset-0 rounded-full border border-white/8' />
  </div>
);

const WinnersMoon = ({ group }: { group: number | null }) => (
  <div className='relative mx-auto mt-5 aspect-square w-full max-w-78 md:mt-8.5 md:max-w-155'>
    <MoonGlow />
    <svg
      role='img'
      aria-label='A full moon circled by 100 stars, one for each winner'
      viewBox='0 0 620 620'
      className='absolute inset-0 size-full'
    >
      {STARS.map((star, index) => (
        <path
          key={star.position}
          d={STAR_PATH}
          transform={star.position}
          fill={star.color}
          opacity={group === null || group === star.group ? 1 : 0.16}
          className={`transition-opacity duration-300 ${
            group === null && index % 7 === 3
              ? 'motion-safe:animate-twinkle'
              : ''
          }`}
        />
      ))}
    </svg>
    {/* Isolated, or the blending below would involve the whole page */}
    <div className='absolute inset-[18.5%] isolate overflow-hidden rounded-full'>
      {/* The picture is larger than the moon in it, so it is moved to fit */}
      <Image
        src='/assets/images/lunar/moon.png'
        alt=''
        width={932}
        height={848}
        sizes='(max-width: 639px) 150vw, 932px'
        className='absolute top-[-57.3%] left-[-67%] h-[212.9%] w-[234%] max-w-none'
      />
      <div className='absolute inset-0 bg-[linear-gradient(295deg,rgba(1,7,67,0.5)_5%,rgba(49,0,99,0.5)_46%,rgba(105,11,124,0.5)_90%)] mix-blend-color' />
      <div className='absolute inset-0 bg-[radial-gradient(circle,rgba(20,6,60,0.55),rgba(20,6,60,0.1)_75%)]' />
    </div>
    <MoonBloom />
    <MoonCountdown />
  </div>
);

export default function LeaderboardSection() {
  const [group, setGroup] = useState<number | null>(null);

  const toggleGroup = (index: number) => {
    setGroup(group === index ? null : index);
    trackEvent(EventNames.BUTTON_CLICK, {
      button_name: 'winner_group',
      button_text: GROUPS[index].ranks,
      button_location: 'leaderboard_section',
    });
  };

  return (
    <section className='relative overflow-hidden bg-[#070424]'>
      <Image
        src='/assets/images/contact/background.webp'
        alt=''
        fill
        sizes='(max-width: 767px) 400vw, 100vw'
        className='object-cover object-bottom'
      />
      <div className='absolute inset-0 bg-[linear-gradient(#040211,rgba(4,2,17,0.2)_24%,rgba(4,2,17,0.1)_48%,rgba(4,2,17,0.72)_74%,#040211)]' />

      <div className='relative mx-auto max-w-7xl px-5 pt-14 pb-8.5 text-center md:pt-32.5'>
        <FadeInWhenVisible y={20}>
          <SectionHeading className='mx-auto max-w-225 text-center'>
            100 winners every full moon
          </SectionHeading>
          <p className='mx-auto mt-4 max-w-135 text-lg leading-[1.4] md:text-xl'>
            Supply, borrow, lock DUST or provide liquidity and you climb the
            leaderboard. When the moon is full, 100 wallets win{' '}
            <strong>500 veDUST each</strong>.
          </p>
        </FadeInWhenVisible>

        <WinnersMoon group={group} />

        <h3 className='font-cinzel mt-4 text-[22px] leading-[1.15] font-normal text-balance uppercase md:mt-6.5 md:text-[28px]'>
          You don’t have to be at the top
        </h3>
        <p className='mx-auto mt-2 mb-4 max-w-125 leading-[1.4] text-balance md:mb-6 md:text-lg'>
          Half the prizes go to the first 100. The other half are drawn from
          everyone below them.
        </p>
        <div
          role='group'
          aria-label='Winners by leaderboard rank'
          className='mx-auto grid max-w-245 grid-cols-4 gap-2 md:gap-3.5'
        >
          {GROUPS.map(({ winners, ranks, short, color }, index) => (
            <button
              key={ranks}
              type='button'
              data-snow-ledge
              aria-pressed={group === index}
              onClick={() => toggleGroup(index)}
              // A raised key, lit from above in its color, that sinks when pressed
              className={`cursor-pointer rounded-[14px] border bg-[radial-gradient(110%_80%_at_50%_0%,color-mix(in_srgb,var(--group)_20%,transparent),transparent_75%),linear-gradient(#2a1262,#12072f)] px-1 pt-3 pb-3 text-sm leading-[1.35] font-medium transition duration-150 ease-out hover:brightness-120 active:translate-y-0.75 active:shadow-[inset_0_3px_8px_rgba(3,0,16,0.55),0_1px_0_#2b1560] motion-reduce:transition-none md:rounded-[18px] md:px-4.5 md:pt-5 md:pb-5.5 md:text-base ${
                group === index
                  ? 'translate-y-0.5 border-(--group) shadow-[inset_0_3px_8px_rgba(3,0,16,0.55),0_2px_0_#2b1560]'
                  : 'border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_0_#2b1560,0_12px_22px_rgba(3,0,16,0.45)]'
              }`}
              style={{ '--group': color } as CSSProperties}
            >
              <span className='font-cinzel block text-[32px] leading-none text-(--group) [text-shadow:0_0_22px_color-mix(in_srgb,var(--group)_45%,transparent)] md:text-5xl'>
                {winners}
              </span>
              <span className='mt-1 block'>winners</span>
              <strong className='mt-1.5 block whitespace-pre max-[345px]:text-[13px] md:hidden'>
                {short}
              </strong>
              <strong className='mt-2.5 hidden text-[17px] md:block'>
                {ranks}
              </strong>
            </button>
          ))}
        </div>
        <p className='mx-auto mt-4.5 max-w-140 text-[15px] leading-[1.4] text-[#d9d0ee] md:mt-5.5 md:text-base'>
          Each group’s winners are drawn at random, weighted by activity. More
          activity means better odds, never a guarantee.
        </p>

        <div className='mt-8.5 flex flex-wrap items-center justify-center gap-x-7 gap-y-3.5 max-md:mt-6'>
          <ActionButton
            text='See the leaderboard'
            href={`${APP_URL}leaderboard`}
            buttonName='see_leaderboard'
            buttonLocation='leaderboard_section'
          />
          <a
            href={DISCORD_URL}
            target='_blank'
            rel='noopener noreferrer'
            onClick={() =>
              trackEvent(EventNames.BUTTON_CLICK, {
                button_name: 'join_discord',
                button_text: 'Join us on Discord',
                button_location: 'footer',
              })
            }
            className='py-3 text-lg leading-[1.4] font-semibold underline underline-offset-6 transition-colors hover:text-purple-300'
          >
            Join us on Discord
          </a>
        </div>

        <footer className='flex flex-wrap justify-center gap-x-9 pt-9 md:pt-22.5'>
          {FOOTER_LINKS.map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              target={href === DOCS_URL ? '_blank' : undefined}
              rel={href === DOCS_URL ? 'noopener noreferrer' : undefined}
              className='py-3 text-base leading-[1.4] transition-colors hover:text-purple-300'
            >
              {label}
            </Link>
          ))}
        </footer>
      </div>
    </section>
  );
}
