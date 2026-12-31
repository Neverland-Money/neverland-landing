import StarrySky from '@/components/ui/StarrySky';

/** Star field and gradient backdrop of the brand and legal pages. */
export default function PageBackground() {
  return (
    <>
      <StarrySky
        starCount={300}
        shootingStarCount={0}
        glowPercentage={0}
        fullPage
        zIndex={1}
      />
      {/* Unified Background Layer */}
      <div className='fixed inset-0 z-0'>
        {/* Base gradient */}
        <div className='absolute inset-0 bg-linear-to-br from-[#0b0414] via-[#2d1b69]/30 to-[#090016]' />
        {/* Subtle radial overlay */}
        <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-purple-900/10 via-transparent to-transparent' />
      </div>
    </>
  );
}
