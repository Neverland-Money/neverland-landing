import type { MouseEvent } from 'react';

import { useScrollContext } from '@/components/SmoothScroll';
import { scrollToEasing } from '@/utils/scrollEasing';

/** Click handler for a link to a section of this page. */
export function useScrollToSection() {
  const { lenis } = useScrollContext();

  return (event: MouseEvent, sectionId: string) => {
    // With one of these the link opens elsewhere, or is saved
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    const section = document.getElementById(sectionId);
    if (!section) return;

    if (lenis) {
      lenis.scrollTo(section, {
        // Lenis subtracts scroll-margin-top; add it back so the section fills the screen
        offset: Number.parseFloat(getComputedStyle(section).scrollMarginTop),
        duration: 1.5,
        easing: scrollToEasing,
      });
    } else {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
}
