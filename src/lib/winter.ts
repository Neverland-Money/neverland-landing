import { useSyncExternalStore } from 'react';

import { useWrappedPhase } from './wrapped';

/** Remembers, per browser, that the visitor turned the winter theme off. */
export const WINTER_OFF_KEY = 'neverland-winter-2026:off';

const listeners = new Set<() => void>();
/** Stands in for blocked storage, so the choice lasts for this visit. */
let isOffForVisit = false;

function isTurnedOff() {
  try {
    return localStorage.getItem(WINTER_OFF_KEY) !== null;
  } catch {
    return isOffForVisit;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener); // From other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

/**
 * The winter theme, which lasts as long as Wrapped does: falling snow, the snow
 * on buttons and cards, and the snow on the hero's mountain.
 */
export function useWinter() {
  const isSeason = useWrappedPhase() !== 'off';
  const isOff = useSyncExternalStore(subscribe, isTurnedOff, () => false);
  return { isSeason, isOn: isSeason && !isOff };
}

export function toggleWinter() {
  isOffForVisit = !isTurnedOff();
  try {
    if (isOffForVisit) localStorage.setItem(WINTER_OFF_KEY, '1');
    else localStorage.removeItem(WINTER_OFF_KEY);
  } catch {
    // Blocked storage: see above.
  }
  for (const listener of listeners) listener();
}
