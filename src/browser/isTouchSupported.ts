/**
 * Check if user's browser supports touch events
 *
 * @returns Boolean indicating if user's browser supports touch events
 */
export const isTouchSupported = (): boolean =>
  'ontouchstart' in window || navigator.maxTouchPoints > 0;
