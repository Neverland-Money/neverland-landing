import { useSyncExternalStore } from 'react';

/** Remembers, per browser, that the visitor opened or closed the card. */
export const WRAPPED_ANSWER_KEY = 'neverland-wrapped-2026:answered';

/**
 * - `off`: before hydration, and once the season is over
 * - `card`: not answered yet, so the home page shows the invitation
 * - `answered`: opened or closed, so the header keeps a link to Wrapped
 */
export type WrappedPhase = 'off' | 'card' | 'answered';

/** Wrapped runs through January 7, 2027, on the visitor's own clock. */
const seasonEnd = () => new Date(2027, 0, 8).getTime();

const MAX_TIMEOUT = 2_147_483_647;

let phase: WrappedPhase = 'off';
let expiry: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function setPhase(next: WrappedPhase) {
  if (next === phase) return;
  phase = next;
  for (const listener of listeners) listener();
}

function isAnswered() {
  if (phase === 'answered') return true;
  try {
    return localStorage.getItem(WRAPPED_ANSWER_KEY) !== null;
  } catch {
    return false; // Blocked storage: the phase still remembers this visit.
  }
}

function sync() {
  clearTimeout(expiry);
  const left = seasonEnd() - Date.now();
  if (left <= 0) {
    setPhase('off');
    return;
  }
  expiry = setTimeout(sync, Math.min(left, MAX_TIMEOUT));
  setPhase(isAnswered() ? 'answered' : 'card');
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.addEventListener('storage', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    clearTimeout(expiry);
    window.removeEventListener('storage', sync);
    document.removeEventListener('visibilitychange', sync);
  };
}

export const useWrappedPhase = () =>
  useSyncExternalStore(
    subscribe,
    () => phase,
    () => 'off' as const,
  );

export function answerWrapped() {
  try {
    localStorage.setItem(WRAPPED_ANSWER_KEY, '1');
  } catch {
    // Blocked or full storage: the phase still remembers this visit.
  }
  setPhase('answered');
}
