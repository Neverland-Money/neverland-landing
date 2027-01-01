'use client';

import { Snowflake } from 'lucide-react';

import { toggleWinter, useWinter } from '@/lib/winter';
import { EventNames, trackEvent } from '@/utils/analytics';

/** Turns the winter theme off and on, for as long as its season lasts. */
export function WinterToggle() {
  const { isSeason, isOn } = useWinter();

  const handleClick = () => {
    toggleWinter();
    trackEvent(EventNames.BUTTON_CLICK, {
      button_name: 'winter_theme',
      button_location: 'header',
      action: isOn ? 'off' : 'on',
    });
  };

  if (!isSeason) return null;

  return (
    <button
      type='button'
      aria-label='Winter theme'
      aria-pressed={isOn}
      title={isOn ? 'Turn the snow off' : 'Turn the snow on'}
      onClick={handleClick}
      className={`relative flex cursor-pointer items-center rounded-full border p-2 transition-colors after:absolute after:-inset-1 hover:border-purple-400 ${
        isOn
          ? 'border-[#cfe0ff]/60 bg-[#cfe0ff]/15 text-white'
          : 'border-white/20 text-white/50'
      }`}
    >
      <Snowflake
        aria-hidden='true'
        className={`size-5 transition-transform duration-500 motion-reduce:transition-none ${isOn ? '' : '-rotate-60'}`}
      />
    </button>
  );
}
