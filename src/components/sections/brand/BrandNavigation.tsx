'use client';

import { useEffect, useState } from 'react';

import { useScrollContext } from '@/components/SmoothScroll';

interface NavigationItem {
  id: string;
  label: string;
}

const navigationItems: NavigationItem[] = [
  { id: 'logo-assets', label: 'Logo Assets' },
  { id: 'color-palette', label: 'Color Palette' },
  { id: 'typography', label: 'Typography' },
  { id: 'donts', label: "Brand Don'ts" },
  { id: 'downloads', label: 'Asset Downloads' },
];

// A section becomes active once its top is this close to the top of the screen
const HEADER_LINE = 200;

export function BrandNavigation() {
  const [activeSection, setActiveSection] = useState('logo-assets');
  const { lenis } = useScrollContext();

  useEffect(() => {
    const handleScroll = () => {
      // At the page end the last section is active, even if it is too short to
      // reach the header line
      const isPageEnd =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;

      const active = navigationItems.findLast(({ id }) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        return isPageEnd || (top !== undefined && top <= HEADER_LINE);
      });
      setActiveSection((active ?? navigationItems[0]).id);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Set initial active section

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element && lenis) {
      lenis.scrollTo(element, {
        duration: 1.2,
        offset: -80, // Account for header height
      });
    } else if (element) {
      // Fallback for when lenis is not available
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav aria-label='Brand sections' className='w-full'>
      {/* Mobile: Horizontal scrollable layout */}
      <div className='lg:hidden'>
        <div className='flex scrollbar-none gap-2 overflow-x-auto pb-2'>
          {navigationItems.map((item) => (
            <button
              type='button'
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              aria-current={activeSection === item.id ? 'location' : undefined}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                activeSection === item.id
                  ? 'bg-linear-to-r from-purple-400 to-pink-400 text-white'
                  : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-gray-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop: Vertical layout */}
      <ul className='hidden space-y-4 lg:block'>
        {navigationItems.map((item, index) => (
          <li key={item.id}>
            <button
              type='button'
              onClick={() => scrollToSection(item.id)}
              aria-current={activeSection === item.id ? 'location' : undefined}
              className={`block w-full cursor-pointer px-4 py-3 text-left text-base font-medium transition-all duration-200 ${
                activeSection === item.id
                  ? 'text-white'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              {item.label}
            </button>
            {index < navigationItems.length - 1 && (
              <div className='mt-4 h-px w-full bg-linear-to-r from-purple-400 to-pink-400' />
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
