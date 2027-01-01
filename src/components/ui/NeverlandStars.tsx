import type { Ref } from 'react';

// Light falls off fast near its source and then ever more slowly
const HALO =
  'radial-gradient(closest-side, rgba(226,232,255,0.6), rgba(196,206,255,0.27) 7%, rgba(172,180,255,0.13) 16%, rgba(158,158,255,0.06) 30%, rgba(150,140,255,0.022) 52%, rgba(150,140,255,0.006) 76%, transparent)';
const RAY =
  'radial-gradient(closest-side, #fff, rgba(224,231,255,0.62) 30%, rgba(200,210,255,0.2) 62%, transparent)';
const POINT =
  'radial-gradient(closest-side, #fff 45%, rgba(222,230,255,0.5) 66%, transparent)';

// Odd, so that every light has a middle pixel and they all share it. Anything
// between two pixels would blur such thin rays away.
const odd = (length: number) => 2 * Math.round((length - 1) / 2) + 1;

/** A patch of light around the middle of a star that is `size` pixels large */
function Light({
  size,
  width,
  height = width,
  image,
}: {
  size: number;
  width: number;
  height?: number;
  image: string;
}) {
  return (
    <span
      className='absolute'
      style={{
        left: (size - odd(width)) / 2,
        top: (size - odd(height)) / 2,
        width: odd(width),
        height: odd(height),
        backgroundImage: image,
      }}
    />
  );
}

/** A point of light with hair-thin rays. `size` is their length at rest. */
function Star({
  size,
  x,
  y,
  twinkle = '',
  delay = '',
}: {
  size: number;
  x: number;
  y: number;
  twinkle?: string;
  delay?: string;
}) {
  const rays = (
    <>
      <Light size={size} width={size} height={1} image={RAY} />
      <Light size={size} width={1} height={size} image={RAY} />
    </>
  );
  return (
    <span
      data-star
      className='absolute'
      style={{ left: x, top: y, width: size, height: size }}
    >
      <span
        className={`motion-safe:animate-twinkle absolute inset-0 ${twinkle}`}
      >
        <Light size={size} width={size * 2.6} image={HALO} />
        {rays}
      </span>
      {rays}
      <Light size={size} width={size * 0.3} image={POINT} />
      {/* The light swells slowly, and takes even longer to die away */}
      <span
        data-shine
        className={`absolute inset-0 opacity-0 transition-opacity duration-2500 ease-in-out group-hover/stars:opacity-100 group-hover/stars:duration-1200 ${delay}`}
      >
        <span className='motion-safe:animate-breathe absolute inset-0'>
          <Light size={size} width={size * 7} image={HALO} />
        </span>
        <Light size={size} width={size * 2.6} height={3} image={RAY} />
        <Light size={size} width={3} height={size * 3.4} image={RAY} />
        <Light size={size} width={size * 0.4} image={POINT} />
      </span>
    </span>
  );
}

/**
 * The second star to the right, and the one before it: the way to Neverland,
 * placed like in the logo. Small, but a little brighter than the other stars,
 * they are for visitors to find: they light up when the mouse comes near.
 */
export function NeverlandStars({
  ref,
  className = '',
}: {
  ref?: Ref<HTMLDivElement>;
  className?: string;
}) {
  return (
    <div
      ref={ref}
      aria-hidden='true'
      className={`group/stars size-12 ${className}`}
    >
      <div className='relative size-full'>
        <Star size={9} x={16} y={23} twinkle='[animation-delay:-1.7s]' />
        <Star size={13} x={21} y={14} delay='group-hover/stars:delay-500' />
      </div>
    </div>
  );
}
