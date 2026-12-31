'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useScrollToSection } from '@/components/hooks/useScrollToSection';
import { WinterToggle } from '@/components/ui/WinterToggle';
import { useWrappedPhase } from '@/lib/wrapped';
import { EventNames, trackEvent } from '@/utils/analytics';
import {
  DISCORD_URL,
  DOCS_URL,
  NEWS_URL,
  TELEGRAM_URL,
  WRAPPED_URL,
  X_URL,
} from '@/utils/links';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'features', label: 'Features' },
  { id: 'explore', label: 'Explore' },
  { id: 'stats', label: 'Stats' },
  { id: 'faq', label: 'FAQ' },
  { id: 'profiles', label: 'Profiles' },
  { id: 'leaderboard', label: 'Leaderboard' },
];

type ExternalLink = {
  label: string;
  href: string;
  icon: string;
  linkName?: string; // Set only where desktop clicks are tracked
  invert?: boolean;
};

const EXTERNAL_LINKS: ExternalLink[] = [
  { label: 'X', href: X_URL, icon: 'x', linkName: 'x' },
  { label: 'Discord', href: DISCORD_URL, icon: 'discord', linkName: 'discord' },
  {
    label: 'Telegram',
    href: TELEGRAM_URL,
    icon: 'telegram',
    linkName: 'telegram',
  },
  { label: 'Medium', href: NEWS_URL, icon: 'medium', invert: true },
  { label: 'Docs', href: DOCS_URL, icon: 'docs', invert: true },
];

// The way back to Wrapped, once the visitor has answered its card
const WRAPPED_LINK: ExternalLink = {
  label: 'Neverland Wrapped 2026',
  href: WRAPPED_URL,
  icon: 'wrapped',
  linkName: 'wrapped',
};

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const isMainPage = pathname === '/';
  const scrollToSection = useScrollToSection();
  const hasWrappedLink = useWrappedPhase() === 'answered';
  const externalLinks = hasWrappedLink
    ? [...EXTERNAL_LINKS, WRAPPED_LINK]
    : EXTERNAL_LINKS;

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  useEffect(() => {
    const handleScroll = () => {
      // Check if we've scrolled past the hero section
      // The hero section has a height of 100vh
      const scrollPosition = window.scrollY;
      const windowHeight = window.innerHeight;

      // Set isScrolled to true if we've scrolled past 90% of the hero section
      setIsScrolled(scrollPosition > windowHeight * 0.9);
    };

    // Add scroll event listener
    window.addEventListener('scroll', handleScroll);

    // Initial check
    handleScroll();

    // Cleanup event listener on component unmount
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSmoothScroll = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string,
  ) => {
    scrollToSection(e, targetId);
    trackEvent(EventNames.BUTTON_CLICK, {
      menu_item: targetId,
      location: 'header_navigation',
    });
    // Close mobile menu if open
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <header>
      {/* Fixed Header with permanent blur effect */}
      <nav className='fixed inset-x-0 top-0 z-50 flex items-center justify-between p-4 transition-all duration-500'>
        {/* Main liquid glass effect container */}
        <div className='liquid-glass-container absolute inset-0 -z-10' />

        {/* Animated shimmer effect */}
        <div className='liquid-glass-shimmer absolute inset-x-0 top-0 -z-10 h-full overflow-hidden' />

        {/* Light refraction effect */}
        <div className='liquid-glass-glow absolute inset-0 -z-10' />

        {/* CSS for liquid glass styling */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
              .liquid-glass-container {
                background-color: rgba(5,2,18,0.2);
                backdrop-filter: blur(8px);
                -webkit-backdrop-filter: blur(8px);
                box-shadow: 2px 2px 2px rgba(0, 0, 0, 0.2);
              }
              
              .liquid-glass-glow {
                background: radial-gradient(ellipse at top, rgba(255,255,255,0.1), transparent 70%);
                opacity: 0.6;
              }
              
              .liquid-glass-shimmer {
                background: linear-gradient(90deg, transparent, rgba(255,255,255,0.02), transparent);
                transform: translateX(-100%);
                animation: shimmer 5s infinite;
                animation-delay: 1s;
              }
              
              @keyframes shimmer {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(100%); }
              }
            `,
          }}
        />

        <div className='mx-auto flex w-full max-w-7xl items-center justify-between'>
          {/* Logo Section - Left */}
          <Link href='/' className='-my-3 py-3'>
            <div className='z-10 flex items-center gap-1'>
              <Image
                src='/assets/images/header/logo_full.svg'
                alt='Logo'
                width={0}
                height={0}
                className='h-auto w-45'
                preload
              />
            </div>
          </Link>

          {/* Center Nav Menu - Desktop */}
          {isMainPage && (
            <div className='hidden items-center gap-3.5 lg:flex xl:gap-8'>
              {NAV_ITEMS.map(({ id, label }) => (
                <Link
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => handleSmoothScroll(e, id)}
                  className='font-quicksand -mx-2 -my-2.5 px-2 py-2.5 text-base font-normal text-white transition-colors hover:text-purple-300'
                >
                  {label}
                </Link>
              ))}
            </div>
          )}

          <div
            className={`flex items-center gap-1.5 ${hasWrappedLink ? 'xl:gap-3' : 'md:gap-3'}`}
          >
            {/* Social Icons - Right (Desktop) */}
            <div
              className={`hidden ${isMainPage ? 'lg:contents' : 'md:contents'}`}
            >
              {externalLinks.map(({ label, href, icon, linkName, invert }) => (
                <Link
                  key={label}
                  href={href}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='relative flex items-center rounded-full border border-white/20 p-2 transition-colors after:absolute after:-inset-1 hover:border-purple-400'
                  onClick={() => {
                    if (linkName) {
                      trackEvent(EventNames.EXTERNAL_LINK_CLICK, {
                        link_name: linkName,
                        location: 'header_social',
                        url: href,
                      });
                    }
                  }}
                >
                  <Image
                    loading='eager'
                    src={`/assets/images/header/${icon}.svg`}
                    alt={label}
                    width={0}
                    height={0}
                    className={`h-auto w-5 ${invert ? 'invert' : ''}`}
                  />
                </Link>
              ))}
            </div>

            {/* The home page is the only one with snow */}
            {isMainPage && <WinterToggle />}

            {/* Mobile Menu Button */}
            {isMainPage && (
              <button
                type='button'
                className={`-my-1 flex size-11 items-center justify-center rounded-full lg:hidden ${isScrolled ? 'backdrop-blur-sm' : ''}`}
                onClick={toggleMobileMenu}
                aria-expanded={isMobileMenuOpen}
                style={{
                  transition:
                    'background-color 0.3s ease, backdrop-filter 0.3s ease',
                }}
              >
                <Image
                  loading='eager'
                  src='/assets/images/header/mobile-menu.svg'
                  alt='Open Menu'
                  className={`h-auto w-6 transition-all ${isScrolled ? 'brightness-110' : ''}`}
                  width={0}
                  height={0}
                />
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className='fixed inset-0 z-60 overflow-y-auto bg-[rgba(5,2,18,0.85)] backdrop-blur-[17px] lg:hidden'>
          <div className='flex min-h-full flex-col items-start justify-start px-4'>
            {/* Top row with Logo and Close button */}
            <div className='flex h-18 w-full shrink-0 items-center justify-between'>
              {/* Logo Section - Left */}
              <Link
                href='/'
                className='-my-3 py-3'
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <div className='z-10 flex items-center gap-1'>
                  <Image
                    src='/assets/images/header/logo_full.svg'
                    alt='Logo'
                    width={0}
                    height={0}
                    className='h-auto w-45'
                    preload
                  />
                </div>
              </Link>
              {/* Close button */}
              <button
                type='button'
                className='flex size-11 items-center justify-center'
                onClick={toggleMobileMenu}
              >
                <Image
                  loading='eager'
                  src='/assets/images/header/close.svg'
                  alt='Close Menu'
                  className='h-auto w-6'
                  width={0}
                  height={0}
                />
              </button>
            </div>
            {/* Mobile Navigation Links */}
            {isMainPage && (
              <div className='mt-6 flex flex-col gap-2'>
                {NAV_ITEMS.map(({ id, label }) => (
                  <Link
                    key={id}
                    href={`#${id}`}
                    onClick={(e) => handleSmoothScroll(e, id)}
                    className='font-cinzel self-stretch py-1.5 text-left text-[32px] leading-[1.1] font-normal text-white uppercase hover:text-purple-400'
                  >
                    {label}
                  </Link>
                ))}
              </div>
            )}

            {/* Mobile Social Links - pushed to the bottom and centered */}
            <div
              className={`mt-auto flex w-full justify-center pt-8 pb-12 ${hasWrappedLink ? 'gap-3' : 'gap-3 min-[400px]:gap-5'}`}
            >
              {externalLinks.map(({ label, href, icon, invert }) => (
                <Link
                  key={label}
                  href={href}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='flex aspect-square max-w-15 flex-1 items-center justify-center rounded-full border-[1.818px] border-[#942ffe]'
                >
                  <Image
                    loading='eager'
                    src={`/assets/images/header/${icon}.svg`}
                    alt={label}
                    width={0}
                    height={0}
                    className={`h-auto w-6 ${invert ? 'invert' : ''}`}
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
