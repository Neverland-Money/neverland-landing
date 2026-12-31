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
    // Past its scroll margin, so the section fills the screen
    scrollPage(window.scrollY + section.getBoundingClientRect().top);
  };
}
