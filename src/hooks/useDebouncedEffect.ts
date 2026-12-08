import { useEffect, useRef } from 'react';
import type { DependencyList } from 'react';
import { STORAGE_DEBOUNCE_MS } from '../constants/appConfig';

/**
 * Runs an effect callback after a debounce delay whenever dependencies change.
 * Automatically cancels pending timers on rapid state updates or component unmount.
 */
export function useDebouncedEffect(
  effect: () => void,
  deps: DependencyList,
  delayMs: number = STORAGE_DEBOUNCE_MS
): void {
  const effectRef = useRef(effect);
  effectRef.current = effect;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      effectRef.current();
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, delayMs]);
}
