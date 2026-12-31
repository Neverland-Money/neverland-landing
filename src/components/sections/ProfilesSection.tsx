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
    profileName: 'Tide Rider Marlow',
    howToGet: '5 DUST in the shop.',
  },
  {
    slug: 'the-explorer',
    name: 'the Explorer',
    profileName: 'Marlow the Explorer',
    howToGet: 'Free, and yours from the start.',
  },
  {
    slug: 'pixie-confidant',
    name: 'Pixie Confidant',
    profileName: 'Pixie Confidant Marlow',
    howToGet: '10 DUST in the shop.',
  },
  {
    slug: 'pirate-captain',
    name: 'Pirate Captain',
    profileName: 'Pirate Captain Marlow',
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
    <div className='relative p-8 max-[375px]:p-5'>
      <div className='flex items-center gap-5.5'>
        <div className='relative size-31.5 shrink-0 max-[375px]:size-24'>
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
          <p className='text-base leading-[1.4] text-[#ead5ff]'>
            Example profile
          </p>
          <p className='font-cinzel mt-0.5 text-[27px] leading-[1.15] max-[375px]:text-2xl'>
            {title.profileName}
          </p>
          <p className='mt-2.5 mb-1.5 text-base leading-[1.4] font-semibold'>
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

      <p className='mt-6.5 mb-3 text-base leading-[1.4] font-bold'>Badges</p>
      <ul className='flex flex-wrap gap-x-4.5 gap-y-3.5'>
        {BADGES.map(({ slug, name }) => (
          <li key={slug}>
            <Image
              src={`/assets/images/profiles/badges/${slug}.avif`}
              alt={name}
              title={name}
              width={68}
              height={68}
              className='size-17 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]'
            />
          </li>
        ))}
      </ul>

      <p className='mt-6 mb-2.5 text-base leading-[1.4] font-bold'>
        veDUST collection
      </p>
      <ul className='grid grid-cols-3 gap-3'>
        {COLLECTION.map(({ image, name }) => (
          <li key={image}>
            <Image
              src={`/assets/images/characters/${image}.webp`}
              alt=''
              width={640}
              height={640}
              sizes='(max-width: 1023px) 30vw, 170px'
              className='w-full rounded-xl'
            />
            <p className='mt-2 text-[15px] leading-tight font-semibold sm:text-base'>
              {name}
            </p>
          </li>
        ))}
      </ul>

      <div className='mt-4.5 flex items-center justify-between gap-3.5 rounded-[14px] bg-[#0a0424]/70 px-4.5 py-3.5 text-base leading-[1.4] font-semibold'>
        <span>Supplying</span>
        <span className='flex gap-2'>
          {SUPPLIED.map(({ slug, symbol }) => (
            <Image
              key={slug}
              src={`/assets/images/profiles/tokens/${slug}.svg`}
              alt={symbol}
              width={26}
              height={26}
            />
          ))}
        </span>
      </div>
    </div>
  </div>
);

export default function ProfilesSection() {
  const [theme, setTheme] = useState(THEMES[0]);
  const [title, setTitle] = useState(TITLES[0]);

  return (
    <section className='relative mx-auto max-w-7xl px-5 pt-22.5 pb-37.5'>
      <div className='grid items-center gap-x-16 gap-y-12 lg:grid-cols-2'>
        <FadeInWhenVisible y={20} amount={0.05}>
          <SectionHeading className='text-left'>
            Make a name for yourself
          </SectionHeading>
          <p className='mt-4.5 mb-7.5 max-w-115 text-lg leading-[1.4]'>
            Your profile holds your level, badges and veDUST collection. Dress
            it up with themes and titles from Nadette’s Shop.
          </p>

          <p
            id='theme-label'
            className='mb-2.5 text-lg leading-[1.4] font-bold'
          >
            Pick a theme
          </p>
          <div
            role='group'
            aria-labelledby='theme-label'
            className='flex flex-wrap gap-2.5'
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
                className={`relative h-15 w-23 cursor-pointer overflow-hidden rounded-xl border-2 bg-[#1b0840] transition ${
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
            className='mt-2.5 text-[17px] leading-[1.4] text-[#d9d0ee]'
          >
            {theme.name}. {theme.howToGet}
          </p>

          <p
            id='title-label'
            className='mt-7 mb-2.5 text-lg leading-[1.4] font-bold'
          >
            Wear a title
          </p>
          <div
            role='group'
            aria-labelledby='title-label'
            className='grid max-w-125 gap-2.5 sm:grid-cols-2'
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
                className={`flex min-h-18 cursor-pointer items-center gap-3 rounded-2xl border py-2 pr-4 pl-2.5 text-left text-base leading-[1.3] font-semibold transition-colors ${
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
                  className='size-13 object-contain'
                />
                {item.name}
              </button>
            ))}
          </div>
          <p
            aria-live='polite'
            className='mt-2.5 text-[17px] leading-[1.4] text-[#d9d0ee]'
          >
            {title.howToGet}
          </p>
        </FadeInWhenVisible>

        <FadeInWhenVisible y={20} amount={0.05} className='min-w-0'>
          <ExampleProfile theme={theme} title={title} />
        </FadeInWhenVisible>
      </div>
    </section>
  );
}
