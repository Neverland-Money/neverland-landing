// A seeded generator, so that the server and the browser draw the same stars
function createStars(count: number, seed: number) {
  let state = seed;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  return Array.from({ length: count }, () => ({
    x: `${(random() * 100).toFixed(2)}%`,
    y: `${(random() * 100).toFixed(2)}%`,
    radius: (0.5 + random() * 1.1).toFixed(2),
    opacity: (0.3 + random() * 0.6).toFixed(2),
    twinkles: random() < 0.2,
  }));
}

const STARS = createStars(90, 77);

/** Still, sparse stars that fill the section they are placed in. */
export const StarField = () => (
  <svg
    aria-hidden='true'
    className='pointer-events-none absolute inset-0 size-full fill-white'
  >
    {STARS.map(({ x, y, radius, opacity, twinkles }) => (
      <circle
        key={`${x} ${y}`}
        cx={x}
        cy={y}
        r={radius}
        opacity={opacity}
        className={twinkles ? 'motion-safe:animate-twinkle' : undefined}
      />
    ))}
  </svg>
);
