'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useInView } from 'react-intersection-observer';

import { useReducedMotion } from '@/components/hooks/useReducedMotion';
import { BlurredLoadingText } from '@/components/ui/BlurredLoadingText';
import {
  isRecent,
  type LiveRevenue,
  nextShown,
  type ShownRevenue,
} from '@/lib/liveRevenue';
import { hasStatValue } from '@/lib/UserbaseContext';

/** Keeps the amount for this tab, so that a reload never shows less. */
const SHOWN_KEY = 'neverland-revenue:shown';

const DECIMALS = 4;
const formatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: DECIMALS,
  maximumFractionDigits: DECIMALS,
});

function recallAmount() {
  try {
    const { amount, updatedAt } = JSON.parse(
      sessionStorage.getItem(SHOWN_KEY) ?? '{}',
    );
    return amount && isRecent({ updatedAt }, Date.now()) ? Number(amount) : 0;
  } catch {
    return 0; // Blocked storage: a reload starts from the latest total
  }
}

/** One box per character. A digit's box has a fixed width, so nothing jitters. */
function createCharacters(text: string) {
  const decimalsStart = text.indexOf('.');
  return Array.from(text, (character, index) => {
    const box = document.createElement('span');
    const isDigit = /\d/.test(character);
    box.className = [
      isDigit && 'inline-block w-[0.64em] text-center',
      index >= decimalsStart && 'text-[0.72em] text-[#eab8ff]',
    ]
      .filter(Boolean)
      .join(' ');
    return box;
  });
}

/**
 * Counts up between updates. It writes to the page by itself, because a React
 * render on every frame would be far too much work.
 */
function RevenueTicker({ revenue }: { revenue: LiveRevenue }) {
  const { ref: inViewRef, inView } = useInView();
  const isStill = useReducedMotion();
  const isCounting = inView && !isStill;
  const numberRef = useRef<HTMLSpanElement | null>(null);
  const spokenRef = useRef<HTMLSpanElement>(null);
  const shown = useRef<ShownRevenue | null>(null);

  const ref = useCallback(
    (node: HTMLSpanElement | null) => {
      numberRef.current = node;
      inViewRef(node);
    },
    [inViewRef],
  );

  useEffect(() => {
    const paint = () => {
      const node = numberRef.current;
      if (!node) return;
      const now = Date.now();
      const last = shown.current ?? { amount: recallAmount(), at: now };
      shown.current = nextShown(last, revenue, now);
      const text = `$${formatter.format(shown.current.amount)}`;
      if (node.children.length !== text.length) {
        node.replaceChildren(...createCharacters(text));
      }
      for (let i = 0; i < text.length; i++) {
        const box = node.children[i];
        if (box.textContent !== text[i]) box.textContent = text[i];
      }
      // Screen readers find the same dollars here, but their changes are not
      // announced: a number that always rises would keep interrupting them
      const spoken = spokenRef.current;
      const [dollars] = text.split('.');
      if (spoken && spoken.textContent !== dollars) {
        spoken.textContent = dollars;
      }
    };

    paint();
    if (!isCounting) return;

    let frame = requestAnimationFrame(function tick() {
      paint();
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [revenue, isCounting]);

  useEffect(() => {
    const remember = () => {
      // Without answers for a day, it may have counted far too fast. The next
      // answer starts afresh instead of waiting for the total to catch up.
      if (!isRecent(revenue, Date.now())) shown.current = null;
      if (!shown.current) return;
      const { amount } = shown.current;
      const { updatedAt } = revenue;
      try {
        sessionStorage.setItem(
          SHOWN_KEY,
          JSON.stringify({ amount, updatedAt }),
        );
      } catch {
        // Blocked storage, see recallAmount
      }
    };
    window.addEventListener('pagehide', remember);
    return () => {
      window.removeEventListener('pagehide', remember);
      remember();
    };
  }, [revenue]);

  return (
    <>
      <span ref={ref} aria-hidden='true' />
      <span ref={spokenRef} className='sr-only' />
    </>
  );
}

export function RevenueCard({ revenue }: { revenue: LiveRevenue | null }) {
  return (
    <div
      data-snow-ledge
      className='w-full rounded-3xl border border-white/20 bg-[#45016d]/55 bg-linear-135 from-white/15 to-white/0 to-40% px-4.5 pt-4 pb-4 text-left md:w-auto md:px-6.5 md:pt-4.5 md:pb-5'
    >
      <p className='font-cinzel text-base leading-[1.4] text-[#ead5ff] uppercase'>
        Total Revenue
      </p>
      <p className='font-cinzel mt-3.5 text-[clamp(28px,8.4vw,33px)] leading-none whitespace-nowrap text-white md:text-[clamp(33px,4.4vw,58px)]'>
        {revenue && hasStatValue(revenue.total) ? (
          <RevenueTicker revenue={revenue} />
        ) : (
          <BlurredLoadingText isLoading text='$0,000,000.0000' />
        )}
      </p>
      <p className='mt-3 text-base leading-[1.4] text-pretty text-[#ead5ff]'>
        Interest paid to suppliers, plus protocol revenue
      </p>
    </div>
  );
}
