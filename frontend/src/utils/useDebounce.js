/**
 * useDebounce.js — a copy of a value that only updates after a pause, so that a
 * search does not run on every keystroke.
 */

import { useState, useEffect } from 'react';

/**
 * Returns a debounced copy of `value` that only updates after `delay` ms
 * of inactivity.
 *
 * @param {*}      value - The value to debounce (usually a string)
 * @param {number} delay - Debounce wait in milliseconds (recommended: 350–500ms)
 * @returns {*} Debounced value
 */
export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Set a timer to update debounced value after the delay
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cancel the previous timer if value changes before delay elapses
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
