'use client';

import Lenis from 'lenis';
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

import { CustomScrollIndicator } from './ui/CustomScrollIndicator';
import { ScrollProgressBar } from './ui/ScrollProgressBar';

interface ScrollContextType {
  lenis: Lenis | null;
  scrollProgress: number;
}

const ScrollContext = createContext<ScrollContextType>({
  lenis: null,
  scrollProgress: 0,
});

export const useScrollContext = () => useContext(ScrollContext);

interface SmoothScrollProps {
  children: ReactNode;
  showProgressBar?: boolean;
  showCustomScrollbar?: boolean;
}

export default function SmoothScroll({
  children,
  showProgressBar = true,
  showCustomScrollbar = true,
}: SmoothScrollProps) {
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  // Store lenis instance in state to trigger re-renders
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1, // Scroll animation length in seconds
      easing: (t) => Math.min(1, 1 - Math.pow(2, -10 * t)), // exponential easing function
      smoothWheel: true, // Enable smooth scrolling for mouse wheel
      touchMultiplier: 1.5, // Make touch scrolling more responsive
      wheelMultiplier: 1, // Default wheel speed
      lerp: 0.1, // Unused while duration and easing are set
      orientation: 'vertical',
    });

    // Add a wheel listener so Lenis ignores dialogs
    const wheelEventListener = (event: WheelEvent) => {
      // Check if the event target is inside a dialog
      const chatWindow = document.querySelector('[role="dialog"]');
      if (
        chatWindow &&
        (chatWindow === event.target ||
          chatWindow.contains(event.target as Node))
      ) {
        // If inside a dialog, prevent Lenis from handling it
        event.stopPropagation();
      }
    };
    document.addEventListener('wheel', wheelEventListener, { capture: true });

    // Monitor scroll progress
    lenis.on('scroll', ({ progress }: { progress: number }) => {
      setScrollProgress(progress);
    });

    // Set state so the context updates
    setLenis(lenis);

    let frame = 0;
    function raf(time: number) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    }

    frame = requestAnimationFrame(raf);

    return () => {
      // Clean up the wheel event listener to prevent memory leaks
      document.removeEventListener('wheel', wheelEventListener, {
        capture: true,
      });
      cancelAnimationFrame(frame);
      // Destroy the Lenis instance
      lenis.destroy();
    };
  }, []);

  return (
    <ScrollContext
      value={{
        lenis,
        scrollProgress,
      }}
    >
      <div id='scroll-container' className='smooth-scroll-container'>
        {children}
        {showProgressBar && <ScrollProgressBar progress={scrollProgress} />}
        {showCustomScrollbar && <CustomScrollIndicator />}
      </div>
    </ScrollContext>
  );
}
