'use client';

import { motion } from 'motion/react';
import { type RefObject, useEffect, useRef, useState } from 'react';

// How far the stars stay from the middle of `keepClear`, in pixels
const CLEARING = 90;

interface Star {
  cx: number;
  cy: number;
  r: number;
  hasGlow: boolean;
}

interface ShootingStar {
  left: number;
  top: number;
  delay: number;
  duration: number;
}

export interface StarrySkyProps {
  /** Number of stars to render, used as given. Default: 500 scaled by screen width / 2560 (minimum 50) */
  starCount?: number;
  /** Number of shooting stars to render. Set to 0 to disable shooting stars. Defaults to responsive values: 3 on mobile, 5 on desktop */
  shootingStarCount?: number;
  /** Whether to extend stars to full scrollable page height instead of just viewport. Defaults to false */
  fullPage?: boolean;
  /** Custom z-index for layering control. Defaults to 2 */
  zIndex?: number;
  /** Percentage of stars that have glow effects (0.0 to 1.0). Defaults to 0.02 (2%) */
  glowPercentage?: number;
  /** An element on the sky that the stars stay away from. Shooting stars may still pass it */
  keepClear?: RefObject<HTMLElement | null>;
}

export default function StarrySky({
  starCount,
  shootingStarCount,
  fullPage = false,
  zIndex = 2,
  glowPercentage = 0.02,
  keepClear,
}: StarrySkyProps = {}) {
  const [stars, setStars] = useState<Star[]>([]);
  const [shootingStars, setShootingStars] = useState<ShootingStar[]>([]);
  const [mounted, setMounted] = useState(false);

  const [documentHeight, setDocumentHeight] = useState(0);

  const sky = useRef<SVGSVGElement>(null);
  const [clearing, setClearing] = useState<{ x: number; y: number }>();

  useEffect(() => {
    setMounted(true);
    if (!fullPage) return;

    let timeout: NodeJS.Timeout | undefined;
    const measureHeight = () => {
      clearTimeout(timeout);
      // Small delay to allow content rendering
      timeout = setTimeout(() => {
        // Not scrollHeight: that includes this sky, so the page could never shrink
        setDocumentHeight(
          Math.max(document.body.offsetHeight, window.innerHeight),
        );
      }, 100);
    };

    // Reports once right away, then on every change of the content's height
    const resizeObserver = new ResizeObserver(measureHeight);
    resizeObserver.observe(document.body);
    window.addEventListener('resize', measureHeight);

    return () => {
      clearTimeout(timeout);
      resizeObserver.disconnect();
      window.removeEventListener('resize', measureHeight);
    };
  }, [fullPage]);

  // Separate effect for star generation that runs when documentHeight changes
  useEffect(() => {
    if (!mounted) return;

    // Wait until we have proper dimensions
    const effectiveHeight = fullPage ? documentHeight : window.innerHeight;
    if (fullPage && documentHeight === 0) return; // Wait for height calculation

    // Scale star count based on screen width - only for default responsive behavior
    const getScaledStarCount = () => {
      // Scale default responsive behavior based on screen width
      const width = window.innerWidth;
      const maxWidth = 2560; // 4K width
      const minWidth = 0; // Minimum mobile width
      const baseStarCount = 500;

      const scaleFactor = Math.max(
        0.1,
        Math.min(1, (width - minWidth) / (maxWidth - minWidth)),
      );
      const scaledStarCount = Math.floor(baseStarCount * scaleFactor);

      return scaledStarCount;
    };

    const responsiveStarCount = starCount ?? getScaledStarCount();
    const responsiveShootingStarCount =
      shootingStarCount ?? (window.innerWidth < 768 ? 3 : 5);

    // Generate random stars data
    const newStars: Star[] = [...Array(responsiveStarCount)].map(() => ({
      cx: Math.floor(Math.random() * window.innerWidth),
      cy: Math.floor(Math.random() * effectiveHeight),
      r: Math.random() * 0.7 + 0.1,
      hasGlow: Math.random() < glowPercentage, // Use glowPercentage prop
    }));

    setStars(newStars);

    // Generate random shooting stars data
    if (responsiveShootingStarCount > 0) {
      const newShootingStars: ShootingStar[] = [
        ...Array(responsiveShootingStarCount),
      ].map(() => {
        const direction = Math.random() > 0.5 ? 1 : -1;
        const buffer = 300;
        const left =
          direction === 1
            ? Math.floor(Math.random() * (window.innerWidth - buffer))
            : Math.floor(Math.random() * (window.innerWidth - buffer)) + buffer;

        return {
          left,
          top: Math.floor(Math.random() * (effectiveHeight * 0.5)),
          delay: Math.random() * 30,
          duration: 2 + Math.random() * 3,
        };
      });

      setShootingStars(newShootingStars);
    } else {
      setShootingStars([]);
    }
  }, [
    mounted,
    documentHeight,
    starCount,
    shootingStarCount,
    fullPage,
    glowPercentage,
  ]);

  // The element can move toward other stars when the window changes
  useEffect(() => {
    if (!mounted || !keepClear) return;

    const measure = () => {
      const origin = sky.current?.getBoundingClientRect();
      const box = keepClear.current?.getBoundingClientRect();
      if (!origin || !box) return;
      setClearing({
        x: box.left + box.width / 2 - origin.left,
        y: box.top + box.height / 2 - origin.top,
      });
    };
    measure();

    let timeout: NodeJS.Timeout | undefined;
    const onResize = () => {
      clearTimeout(timeout);
      timeout = setTimeout(measure, 100);
    };
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener('resize', onResize);
    };
  }, [mounted, keepClear]);

  // Prevent SSR/client mismatch
  if (!mounted) return null;

  return (
    <div id='App'>
      <svg
        ref={sky}
        id='sky'
        width='100%'
        height={fullPage ? `${documentHeight}px` : '100%'}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          pointerEvents: 'none',
          zIndex,
        }}
      >
        <defs>
          <radialGradient id='starGlow' cx='50%' cy='50%' r='50%'>
            <stop offset='0%' stopColor='white' stopOpacity='0.8' />
            <stop offset='25%' stopColor='white' stopOpacity='0.6' />
            <stop offset='50%' stopColor='white' stopOpacity='0.4' />
            <stop offset='75%' stopColor='white' stopOpacity='0.2' />
            <stop offset='100%' stopColor='white' stopOpacity='0' />
          </radialGradient>
        </defs>
        {stars.map((star, i) => {
          if (
            clearing &&
            Math.hypot(star.cx - clearing.x, star.cy - clearing.y) < CLEARING
          )
            return null;

          // Calculate opacity based on position - stars less visible toward the bottom (brighter area)
          const baseOpacity = Math.max(
            0.4,
            1 -
              (star.cy / (fullPage ? documentHeight : window.innerHeight)) *
                0.8,
          );

          return (
            <g key={i}>
              {/* Smooth glow background */}
              {star.hasGlow && (
                <motion.circle
                  cx={star.cx}
                  cy={star.cy}
                  r={star.r + 8}
                  fill='url(#starGlow)'
                  initial={{ opacity: baseOpacity * 0.4 }} // Start with initial opacity
                  animate={{
                    opacity: [
                      baseOpacity * 0.4,
                      baseOpacity * 0.8,
                      baseOpacity * 0.4,
                    ],
                  }}
                  transition={{
                    duration: 2.4,
                    repeat: Number.POSITIVE_INFINITY,
                    delay: (window.innerWidth < 768 ? 80 : 20) * i * 0.001,
                    ease: 'linear',
                  }}
                />
              )}
              {/* Main star */}
              <motion.circle
                cx={star.cx}
                cy={star.cy}
                r={star.r + (star.hasGlow ? 1 : 0.5)}
                stroke='none'
                fill='white'
                initial={{ opacity: baseOpacity * 0.3 }} // Start with initial opacity
                animate={{
                  opacity: [baseOpacity * 0.3, baseOpacity, baseOpacity * 0.3],
                }}
                transition={{
                  duration: 2.4,
                  repeat: Number.POSITIVE_INFINITY,
                  delay: (window.innerWidth < 768 ? 80 : 20) * i * 0.001,
                  ease: 'linear',
                }}
              />
            </g>
          );
        })}
      </svg>

      {shootingStars.length > 0 && (
        <motion.div
          id='shootingstars'
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: fullPage ? `${documentHeight}px` : '100%',
            pointerEvents: 'none',
            zIndex,
          }}
          animate={{
            x: 0,
            y: 'calc(10vh - 70%)',
            rotate: 120,
          }}
          transition={{
            type: 'spring',
            stiffness: 150,
            damping: 60,
          }}
        >
          {shootingStars.map((star, i) => (
            <motion.div
              key={i}
              style={{
                position: 'absolute',
                left: `${star.left}px`,
                top: `${star.top}px`,
                height: '2px',
                background: 'linear-gradient(-45deg, white, rgba(0,0,255,0))',
                filter: 'drop-shadow(0 0 6px white)',
              }}
              animate={{
                opacity: [0, 0.5, 0],
                width: ['0px', '120px', '0px'],
                x: [0, 300],
              }}
              transition={{
                duration: star.duration,
                repeat: Number.POSITIVE_INFINITY,
                delay: star.delay,
                repeatDelay: Math.random() * 10 + 5, // 5-15s pause between repetitions
                ease: 'linear',
              }}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
}
