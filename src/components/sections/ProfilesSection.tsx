'use client';

import Image from 'next/image';
import { useState } from 'react';

import FadeInWhenVisible from '@/components/ui/FadeInWhenVisible';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EventNames, trackEvent } from '@/utils/analytics';

const THEMES = [
  {
    slug: 'moonlight-dreamer',
    name: 'Moonlight Dreamer',
    howToGet: '25 DUST in the shop.',
  },
  {
    slug: 'island-believer',
    name: 'Island Believer',
    howToGet: '25 DUST in the shop.',
  },
  {
    slug: 'the-explorer',
    name: 'Explorer',
    howToGet: 'Free, and yours from the start.',
  },
  {
    slug: 'mermaids-cove',
    name: 'Mermaid’s Cove',
    howToGet: 'Unlocked by providing $20,000 of DUST liquidity.',
  },
  {
    slug: 'pirates-bay',
    name: 'Pirate’s Bay',
    howToGet: 'Unlocked with 50,000 veDUST power in infinite locks.',
  },
];

const TITLES = [
  {
    slug: 'tide-rider',
    name: 'Tide Rider',
    profileName: 'Tide Rider Emmett',
    howToGet: '5 DUST in the shop.',
  },
  {
    slug: 'the-explorer',
    name: 'the Explorer',
    profileName: 'Emmett the Explorer',
    howToGet: 'Free, and yours from the start.',
  },
  {
    slug: 'pixie-confidant',
    name: 'Pixie Confidant',
    profileName: 'Pixie Confidant Emmett',
    howToGet: '10 DUST in the shop.',
  },
  {
    slug: 'pirate-captain',
    name: 'Pirate Captain',
    profileName: 'Pirate Captain Emmett',
    howToGet: 'Earned by collecting all 10 pirates.',
  },
];

const BADGES = [
  { slug: 'neverland-og', name: 'OG' },
  { slug: 'tide-11-winner', name: 'Tide 11 winner' },
  { slug: 'legendary', name: 'Legendary Holder' },
  { slug: 'gold-olympic-medalist', name: 'Olympic Gold Medalist' },
  { slug: 'bug-hunter', name: 'Bug Hunter' },
];

const COLLECTION = [
  { image: 'pirate-10-ruby-legendary', name: 'Cpt George Redwake' },
  { image: 'mermaid-7-ruby-epic', name: 'Kailani' },
  { image: 'pixie-8-sapphire-common', name: 'Luna' },
];

const SUPPLIED = [
  { slug: 'weth', symbol: 'WETH' },
  { slug: 'usdc', symbol: 'USDC' },
  { slug: 'mon', symbol: 'MON' },
];

type Theme = (typeof THEMES)[number];
type Title = (typeof TITLES)[number];

const trackChoice = (kind: string, name: string) =>
  trackEvent(EventNames.BUTTON_CLICK, {
    button_name: `profile_${kind}`,
    button_text: name,
    button_location: 'profiles_section',
  });

// The files are tiny, so the swatch and the profile share the original one.
// Picking a theme then shows it right away, without another download
const ThemeImage = ({
  slug,
  className,
}: {
  slug: string;
  className: string;
}) => (
  <Image
    src={`/assets/images/profiles/themes/${slug}.webp`}
    alt=''
    fill
    unoptimized
    className={`origin-bottom object-cover ${className}`}
  />
);

const ExampleProfile = ({ theme, title }: { theme: Theme; title: Title }) => (
  <div
    data-snow-ledge
    className='relative overflow-hidden rounded-3xl border border-white/20 bg-[#1b0840] shadow-[0_0_80px_rgba(114,0,214,0.35)]'
  >
    <ThemeImage slug={theme.slug} className='scale-112 brightness-145' />
    <div className='relative p-5 lg:p-8'>
      <div className='flex items-center gap-4 lg:gap-5.5'>
        <div className='relative size-26 shrink-0 max-[375px]:size-22 lg:size-31.5'>
          <Image
            src='/assets/images/characters/lostboy-10.webp'
            alt=''
            width={126}
            height={126}
            className='absolute inset-[9%] size-[82%]'
          />
          <Image
            src='/assets/images/characters/frame-emerald-fine.webp'
            alt=''
            width={126}
            height={126}
            className='absolute inset-0 size-full'
          />
        </div>
        <div className='min-w-0'>
          <p className='text-sm leading-[1.4] text-[#ead5ff] lg:text-base'>
            Example profile
          </p>
          <p className='font-cinzel mt-0.5 min-h-[2.3em] text-xl leading-[1.15] max-[375px]:text-[19px] max-[345px]:min-h-[3.45em] sm:min-h-0 lg:text-[27px]'>
            {title.profileName}
          </p>
          <p className='mt-1 mb-1.5 text-[15px] leading-[1.4] font-semibold lg:mt-2.5 lg:text-base'>
            Level 17, Emerald
          </p>
          <div
            aria-hidden='true'
            className='h-2 w-50 max-w-full rounded-sm bg-white/25'
          >
            <div className='h-full w-[68%] rounded-sm bg-[#5be0a0]' />
          </div>
        </div>
      </div>

      <p className='mt-3.5 mb-1.5 text-[15px] leading-[1.4] font-bold lg:mt-6.5 lg:mb-3 lg:text-base'>
        Badges
      </p>
      <ul className='flex justify-between gap-x-2 gap-y-3.5 lg:flex-wrap lg:justify-start lg:gap-x-4.5'>
        {BADGES.map(({ slug, name }) => (
          <li key={slug}>
            <Image
              src={`/assets/images/profiles/badges/${slug}.avif`}
              alt={name}
              title={name}
              width={68}
              height={68}
              className='size-12 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)] max-[375px]:size-10 lg:size-17'
            />
          </li>
        ))}
      </ul>

      <div className='mt-3.5 flex justify-between lg:mt-6 lg:block'>
        <div>
          <p className='mb-2 text-[15px] leading-[1.4] font-bold lg:mb-2.5 lg:text-base'>
            veDUST collection
          </p>
          <ul className='flex gap-2 lg:grid lg:grid-cols-3 lg:gap-3'>
            {COLLECTION.map(({ image, name }) => (
              <li key={image}>
                <Image
                  src={`/assets/images/characters/${image}.webp`}
                  alt=''
                  width={640}
                  height={640}
                  sizes='(max-width: 1023px) 52px, 170px'
                  className='size-13 rounded-lg max-[345px]:size-10 lg:h-auto lg:w-full lg:rounded-xl'
                />
                <p className='sr-only leading-tight font-semibold lg:not-sr-only lg:mt-2'>
                  {name}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className='text-[15px] leading-[1.4] font-bold lg:mt-4.5 lg:flex lg:items-center lg:justify-between lg:gap-3.5 lg:rounded-[14px] lg:bg-[#0a0424]/70 lg:px-4.5 lg:py-3.5 lg:text-base lg:font-semibold'>
          <p>Supplying</p>
          <p className='mt-2 flex h-13 items-center gap-2 lg:mt-0 lg:h-auto'>
            {SUPPLIED.map(({ slug, symbol }) => (
              <Image
                key={slug}
                src={`/assets/images/profiles/tokens/${slug}.svg`}
                alt={symbol}
                width={26}
                height={26}
              />
            ))}
          </p>
        </div>
      </div>
    </div>
  </div>
);

export default function ProfilesSection() {
  const [theme, setTheme] = useState(THEMES[0]);
  const [title, setTitle] = useState(TITLES[0]);

  return (
    <section className='relative mx-auto max-w-7xl px-5 py-14 lg:pt-22.5 lg:pb-37.5'>
      {/* On small screens the profile stands right over the choices, so that
          everyone sees what they pick */}
      <div className='mx-auto grid max-w-125 gap-x-16 gap-y-5 lg:max-w-none lg:grid-cols-2 lg:gap-y-0'>
        <FadeInWhenVisible y={20} className='lg:self-end'>
          <SectionHeading className='text-left'>
            Make a name for yourself
          </SectionHeading>
          <p className='mt-3 max-w-115 text-lg leading-[1.4] lg:mt-4.5 lg:mb-7.5'>
            Your profile holds your level, badges and veDUST collection. Dress
            it up with themes and titles from Nadette’s Shop.
          </p>
        </FadeInWhenVisible>

        <FadeInWhenVisible
          y={20}
          amount={0.05}
          className='min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center'
        >
          <ExampleProfile theme={theme} title={title} />
        </FadeInWhenVisible>

        <FadeInWhenVisible y={20} amount={0.05}>
          <p
            id='theme-label'
            className='mb-2 leading-[1.4] font-bold lg:mb-2.5 lg:text-lg'
          >
            Pick a theme
          </p>
          <div
            role='group'
            aria-labelledby='theme-label'
            className='grid grid-cols-5 gap-2 lg:flex lg:flex-wrap lg:gap-2.5'
          >
            {THEMES.map((item) => (
              <button
                key={item.slug}
                type='button'
                aria-label={item.name}
                aria-pressed={item === theme}
                onClick={() => {
                  setTheme(item);
                  trackChoice('theme', item.name);
                }}
                className={`relative h-12 cursor-pointer overflow-hidden rounded-xl border-2 bg-[#1b0840] transition lg:h-15 lg:w-23 ${
                  item === theme
                    ? 'border-white shadow-[0_0_22px_#9c4dff]'
                    : 'border-white/30 hover:border-white/70'
                }`}
              >
                <ThemeImage
                  slug={item.slug}
                  className='scale-125 brightness-170'
                />
              </button>
            ))}
          </div>
          <p
            aria-live='polite'
            // As high as the longest text, so that the titles stay in place
            className='mt-2 min-h-[2.8em] text-[15px] leading-[1.4] text-[#d9d0ee] lg:mt-2.5 lg:min-h-0 lg:text-[17px]'
          >
            {theme.name}. {theme.howToGet}
          </p>

          <p
            id='title-label'
            className='mt-1.5 mb-2 leading-[1.4] font-bold lg:mt-7 lg:mb-2.5 lg:text-lg'
          >
            Wear a title
          </p>
          <div
            role='group'
            aria-labelledby='title-label'
            className='grid max-w-125 grid-cols-2 gap-2 lg:gap-2.5'
          >
            {TITLES.map((item) => (
              <button
                key={item.slug}
                type='button'
                aria-pressed={item === title}
                onClick={() => {
                  setTitle(item);
                  trackChoice('title', item.name);
                }}
                className={`flex min-h-13 cursor-pointer items-center gap-2 rounded-xl border px-2 py-1.5 text-left text-[15px] leading-[1.2] font-semibold transition-colors lg:min-h-18 lg:gap-3 lg:rounded-2xl lg:py-2 lg:pr-4 lg:pl-2.5 lg:text-base lg:leading-[1.3] ${
                  item === title
                    ? 'border-[#e9c8ff] bg-[#36107e]'
                    : 'border-white/20 bg-[#12062f] hover:border-white'
                }`}
              >
                <Image
                  src={`/assets/images/profiles/titles/${item.slug}.avif`}
                  alt=''
                  width={52}
                  height={52}
                  className='size-9 object-contain lg:size-13'
                />
                {item.name}
              </button>
            ))}
          </div>
          <p
            aria-live='polite'
            className='mt-2 text-[15px] leading-[1.4] text-[#d9d0ee] lg:mt-2.5 lg:text-[17px]'
          >
            {title.howToGet}
          </p>
        </FadeInWhenVisible>
      </div>
    </section>
  );
}
