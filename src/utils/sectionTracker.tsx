'use client';

import type React from 'react';
import { useCallback, useEffect, useRef } from 'react';
import { useInView } from 'react-intersection-observer';

import { EventNames, trackEvent } from './analytics';

// Minimum time in milliseconds to consider a section as "viewed"
const MIN_VIEW_TIME = 2000; // 2 seconds

interface SectionTrackingProps {
  sectionId: string; // ID of the section being tracked
  sectionName: string; // Display name of the section
  children: React.ReactNode;
}

/**
 * Component that tracks when a user sees a section
 * and sends a single analytics event when the section has been viewed
 */
export function SectionTracker({
  sectionId,
  sectionName,
  children,
}: SectionTrackingProps) {
  // A section is in view when at least half of it is visible, or when it covers
  // the middle of the screen, since a tall one never shows half of itself.
  // No triggerOnce: leaving the section has to cancel the timer below
  const { ref: halfRef, inView: isHalfVisible } = useInView({ threshold: 0.5 });
  const { ref: middleRef, inView: coversMiddle } = useInView({
    rootMargin: '-50% 0px',
  });
  const inView = isHalfVisible || coversMiddle;
  const ref = useCallback(
    (node: HTMLDivElement | null) => {
      halfRef(node);
      middleRef(node);
    },
    [halfRef, middleRef],
  );

  const hasBeenViewed = useRef<boolean>(false);

  // Handle visibility changes
  useEffect(() => {
    // When section comes into view
    if (inView && !hasBeenViewed.current) {
      // Set a timeout to ensure user has actually seen the section (not just scrolled past)
      const timeoutId = setTimeout(() => {
        // Only track if we haven't tracked this section yet
        if (!hasBeenViewed.current) {
          trackEvent(EventNames.SECTION_VIEW, {
            section_id: sectionId,
            section_name: sectionName,
          });

          hasBeenViewed.current = true;
        }
      }, MIN_VIEW_TIME);

      return () => clearTimeout(timeoutId);
    }

    return undefined;
  }, [inView, sectionId, sectionName]);

  return (
    // Without this margin, the header would cover the heading on small screens
    <div ref={ref} id={sectionId} className='scroll-mt-10 lg:scroll-mt-0'>
      {children}
    </div>
  );
}
