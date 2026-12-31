import { useSyncExternalStore } from 'react';

import { useWrappedPhase } from './wrapped';

/** Remembers, per browser, that the visitor turned the winter theme off. */
export const WINTER_OFF_KEY = 'neverland-winter-2026:off';

const listeners = new Set<() => void>();
/** The choice for this visit, when storage is blocked or full. */
let isOffForVisit: boolean | null = null;

function isTurnedOff() {
  if (isOffForVisit !== null) return isOffForVisit;
  try {
    return localStorage.getItem(WINTER_OFF_KEY) !== null;
  } catch {
    return false;
  }
}

function subscribe(listener: () => void) {
  const followOtherTab = ({ key }: StorageEvent) => {
    // No key means that all of the storage was cleared
    if (key !== null && key !== WINTER_OFF_KEY) return;
    isOffForVisit = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener('storage', followOtherTab);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', followOtherTab);
  };
}

/**
 * The winter theme, which lasts as long as Wrapped does: falling snow, the snow
 * on buttons and cards, and the snow and ice over the hero's picture.
 */
export function useWinter() {
  const isSeason = useWrappedPhase() !== 'off';
  const isOff = useSyncExternalStore(subscribe, isTurnedOff, () => false);
  return { isSeason, isOn: isSeason && !isOff };
}

export function toggleWinter() {
  const isOff = !isTurnedOff();
  try {
    if (isOff) localStorage.setItem(WINTER_OFF_KEY, '1');
    else localStorage.removeItem(WINTER_OFF_KEY);
    isOffForVisit = null;
  } catch {
    isOffForVisit = isOff;
  }
  for (const listener of listeners) listener();
}
