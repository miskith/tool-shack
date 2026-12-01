import type { IAnimationControls } from './interfaces/runAnimation.js';

/**
 * Run function as animation using requestAnimationFrame
 *
 * @param callback Function to be run as animation
 * @param autoStart If animation should start right away or just return callbacks
 * @returns Callbacks to start animation (startAnimation) and stop animation (stopAnimation)
 */
export const runAnimation = (
  callback: (timestamp: DOMHighResTimeStamp) => void,
  autoStart = true,
): IAnimationControls => {
  let isRunning = false;
  let requestedAnimationFrame: number | null = null;

  const runAnimation = (): void => {
    requestedAnimationFrame = requestAnimationFrame((timestamp: DOMHighResTimeStamp): void => {
      requestedAnimationFrame = null;
      callback(timestamp);

      if (isRunning && requestedAnimationFrame === null) {
        runAnimation();
      }
    });
  };

  const startAnimation = (): void => {
    if (isRunning) {
      return;
    }

    isRunning = true;
    runAnimation();
  };

  const stopAnimation = (): void => {
    if (!isRunning) {
      return;
    }

    isRunning = false;

    if (requestedAnimationFrame !== null) {
      cancelAnimationFrame(requestedAnimationFrame);
      requestedAnimationFrame = null;
    }
  };

  if (autoStart) {
    startAnimation();
  }

  return { startAnimation, stopAnimation };
};
