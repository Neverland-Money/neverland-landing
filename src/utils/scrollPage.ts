/** Scrolls the page there, at once for visitors who ask for less motion. */
export function scrollPage(top: number) {
  const { matches } = window.matchMedia('(prefers-reduced-motion: reduce)');
  window.scrollTo({ top, behavior: matches ? 'instant' : 'smooth' });
}
