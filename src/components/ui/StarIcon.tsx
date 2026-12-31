import Image, { type ImageProps } from 'next/image';

export const StarIcon = ({
  width = 26,
  height = 26,
  ...props
}: Omit<ImageProps, 'src' | 'alt'>) => (
  <Image
    src='/assets/images/star.svg'
    alt=''
    width={width}
    height={height}
    // A box narrower than the star would otherwise squash it.
    className={`max-w-none ${height === 26 ? 'h-6' : ''} ${width === 26 ? 'w-6' : ''}`}
    {...props}
  />
);
