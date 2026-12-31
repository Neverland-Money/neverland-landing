'use client';

import { Check, Copy } from 'lucide-react';

import { useCopyToClipboard } from '@/components/hooks/useCopyToClipboard';

function CopyableValue({ value }: { value: string }) {
  const { isCopied, copyToClipboard } = useCopyToClipboard();
  const Icon = isCopied ? Check : Copy;

  return (
    <div className='flex items-center justify-between'>
      <span className='font-mono text-sm text-gray-300'>{value}</span>
      <button
        type='button'
        onClick={() => copyToClipboard(value)}
        aria-label={`Copy ${value}`}
        className='cursor-pointer rounded p-1 text-gray-400 hover:bg-gray-800 hover:text-white'
      >
        <Icon className='size-4' />
      </button>
    </div>
  );
}

function ColorCard({
  color,
}: {
  color: { name: string; hex: string; rgb: string };
}) {
  return (
    <div className='rounded-lg bg-gray-900/50 p-6'>
      <h4 className='font-semibold text-white'>{color.name}</h4>

      <div
        className='my-4 h-20 w-full rounded-lg'
        style={{ backgroundColor: color.hex }}
      />

      <div className='space-y-2'>
        <CopyableValue value={color.hex} />
        <CopyableValue value={`rgb(${color.rgb})`} />
      </div>
    </div>
  );
}

export function ColorPalette() {
  const gradientInfo = {
    name: 'Neverland Gradient',
    gradient: 'linear-gradient(to bottom, #192170 0%, #480052 100%)',
  };

  const primaryColors = [
    {
      name: 'Neverland Blue',
      hex: '#192170',
      rgb: '25, 33, 112',
    },
    {
      name: 'Neverland Purple',
      hex: '#480052',
      rgb: '72, 0, 82',
    },
  ];

  const secondaryColors = [
    {
      name: 'Neverland Magenta',
      hex: '#b506f5',
      rgb: '181, 6, 245',
    },
    {
      name: 'Neverland White',
      hex: '#FFFFFF',
      rgb: '255, 255, 255',
    },
  ];

  return (
    <section className='py-16'>
      <div className='w-full lg:max-w-4xl'>
        <div className='mb-12'>
          <h2 className='mb-6 text-2xl font-semibold text-white'>
            Color Palette
          </h2>
          <p className='mb-6 leading-relaxed text-gray-300'>
            Our signature gradient and brand colors that define the Neverland
            identity.
          </p>
        </div>

        <div className='space-y-12'>
          {/* Gradient Section */}
          <div>
            <h3 className='mb-6 text-xl font-semibold text-white'>Gradient</h3>
            <div className='rounded-lg bg-gray-900/50 p-8'>
              <h4 className='text-xl font-semibold text-white'>
                {gradientInfo.name}
              </h4>
              <div
                className='mt-4 h-32 w-full rounded-lg'
                style={{ background: gradientInfo.gradient }}
              />
            </div>
          </div>

          {/* Primary Colors Section */}
          <div>
            <h3 className='mb-6 text-xl font-semibold text-white'>
              Primary Colors
            </h3>
            <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
              {primaryColors.map((color, index) => (
                <ColorCard key={index} color={color} />
              ))}
            </div>
          </div>

          {/* Secondary/Accent Colors Section */}
          <div>
            <h3 className='mb-6 text-xl font-semibold text-white'>
              Secondary/Accent Colors
            </h3>
            <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
              {secondaryColors.map((color, index) => (
                <ColorCard key={index} color={color} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
