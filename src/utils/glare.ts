// Scroll-driven glare shared by the Features and Security sections
export function getGlare(
  scrollY: number,
  sectionTop: number,
  sectionHeight: number,
) {
  // How far through the section we've scrolled (0 to 1)
  const progress = Math.max(
    0,
    Math.min(
      1,
      (scrollY - sectionTop + window.innerHeight / 2) /
        (sectionHeight + window.innerHeight / 2),
    ),
  );

  return {
    progress,
    position: {
      x: 0.3 + progress * 0.4, // Move horizontally from 0.3 to 0.7
      y: 0.2 + progress * 0.6, // Move vertically from 0.2 to 0.8
    },
  };
}
