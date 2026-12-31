'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useScrollContext } from '@/components/SmoothScroll';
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
import { scrollToEasing } from '@/utils/scrollEasing';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'features', label: 'Features' },
  { id: 'explore', label: 'Explore' },
  { id: 'stats', label: 'Stats' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: 'Contact' },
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
  const { lenis } = useScrollContext();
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
    e.preventDefault();
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      // Use Lenis for smooth scrolling if available
      if (lenis) {
        lenis.scrollTo(targetElement, {
          // Lenis subtracts scroll-margin-top; add it back so the section fills the screen
          offset: Number.parseFloat(
            getComputedStyle(targetElement).scrollMarginTop,
          ),
          duration: 1.5, // Smooth transition duration
          easing: scrollToEasing,
        });
      } else {
        // Fallback to native scrolling
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }

      // Track navigation click
      trackEvent(EventNames.BUTTON_CLICK, {
        menu_item: targetId,
        location: 'header_navigation',
      });
    }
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
          <Link href='/'>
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
            <div className='hidden items-center gap-4 md:flex xl:gap-8'>
              {NAV_ITEMS.map(({ id, label }) => (
                <Link
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => handleSmoothScroll(e, id)}
                  className='font-quicksand text-base font-normal text-white transition-colors hover:text-purple-300'
                >
                  {label}
                </Link>
              ))}
            </div>
          )}

          {/* Social Icons - Right (Desktop) */}
          <div
            className={`hidden items-center md:flex ${hasWrappedLink ? 'gap-1.5 lg:gap-3' : 'gap-3'}`}
          >
            {externalLinks.map(({ label, href, icon, linkName, invert }) => (
              <Link
                key={label}
                href={href}
                target='_blank'
                rel='noopener noreferrer'
                className='flex items-center rounded-full border border-white/20 p-2 transition-colors hover:border-purple-400'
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

          {/* Mobile Menu Button */}
          {isMainPage && (
            <button
              type='button'
              className={`flex size-10 items-center justify-center rounded-full md:hidden ${isScrolled ? 'backdrop-blur-sm' : ''}`}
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
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className='fixed inset-0 z-60 overflow-y-auto bg-[rgba(5,2,18,0.85)] backdrop-blur-[17px] md:hidden'>
          <div className='flex size-full flex-col items-start justify-start px-4'>
            {/* Top row with Logo and Close button */}
            <div className='mb-6 flex h-18 w-full items-center justify-between'>
              {/* Logo Section - Left */}
              <Link href='/' onClick={() => setIsMobileMenuOpen(false)}>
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
                className='relative right-2'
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
              <div className='mt-12 flex flex-col gap-5'>
                {NAV_ITEMS.map(({ id, label }) => (
                  <Link
                    key={id}
                    href={`#${id}`}
                    onClick={(e) => handleSmoothScroll(e, id)}
                    className='font-cinzel self-stretch text-left text-[56px] leading-[100%] font-normal text-white uppercase hover:text-purple-400'
                  >
                    {label.toUpperCase()}
                  </Link>
                ))}
              </div>
            )}

            {/* Mobile Social Links - positioned at the bottom and centered */}
            <div
              className={`absolute inset-x-0 bottom-12 flex justify-center ${hasWrappedLink ? 'gap-3 px-4' : 'gap-5'}`}
            >
              {externalLinks.map(({ label, href, icon, invert }) => (
                <Link
                  key={label}
                  href={href}
                  target='_blank'
                  rel='noopener noreferrer'
                  className={`flex aspect-square items-center justify-center rounded-full border-[1.818px] border-[#942ffe] ${hasWrappedLink ? 'max-w-15 flex-1' : 'size-15 shrink-0'}`}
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
