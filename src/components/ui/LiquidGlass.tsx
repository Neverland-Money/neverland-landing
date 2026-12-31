import type { ReactNode } from 'react';

interface LiquidGlassProps {
  children: ReactNode;
  className?: string;
  overlayColor?: string;
  overlayOpacity?: number;
}

export default function LiquidGlass({
  children,
  className = '',
  overlayColor = '#591a7e',
  overlayOpacity = 0.4,
}: LiquidGlassProps) {
  // Format hex opacity for overlay
  const overlayHexOpacity = Math.round(overlayOpacity * 255)
    .toString(16)
    .padStart(2, '0');

  return (
    <div
      className={`relative flex flex-col items-center justify-center ${className}`}
    >
      {/* Dark overlay with blur effect */}
      <div
        className='absolute inset-0 rounded-3xl'
        style={{
          backgroundColor: `${overlayColor}${overlayHexOpacity}`,
          // Not a Tailwind class, because those set the blur through a variable,
          // which Safari 18+ ignores on macOS 14 (webkit.org/b/297620)
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
        }}
      />

      {/* Border effect */}
      <div className='absolute inset-0 overflow-hidden rounded-3xl border border-white/20'>
        {/* Ultra-subtle top-left edge highlight */}
        <div
          className='absolute top-0 left-0 size-full'
          style={{
            boxShadow: 'inset 1px 1px 0 0 rgba(255, 255, 255, 0.15)',
            background:
              'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 40%)',
          }}
        />

        {/* Subtle bottom-right edge */}
        <div
          className='absolute right-0 bottom-0 size-full'
          style={{
            background:
              'linear-gradient(315deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 40%)',
          }}
        />
      </div>

      {/* Content inside glass container */}
      <div className='relative z-10 w-full'>{children}</div>
    </div>
  );
}
