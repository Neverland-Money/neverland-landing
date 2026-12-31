// Exponential ease-out
export const scrollToEasing = (t: number) =>
  Math.min(1, 1.001 - Math.pow(2, -10 * t));
