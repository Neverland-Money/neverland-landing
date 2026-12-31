import type { MouseEvent } from 'react';

import { scrollPage } from '@/utils/scrollPage';

/** Click handler for a link to a section of this page. */
export function useScrollToSection() {
  return (event: MouseEvent, sectionId: string) => {
    // With one of these the link opens elsewhere, or is saved
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    const section = document.getElementById(sectionId);
    if (!section) return;
    const { top } = section.getBoundingClientRect();
    const margin = Number.parseFloat(getComputedStyle(section).scrollMarginTop);
    scrollPage(window.scrollY + top - margin);
    // As after a jump by the browser itself, Tab goes on from there
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  };
}
