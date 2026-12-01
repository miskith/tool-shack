import type { TOSName } from './interfaces/detectOS.js';

type TNavigatorWithUAData = Navigator & {
  userAgentData?: { platform?: string };
};

/**
 * Detect user operating system from browser environment
 *
 * @returns Detected OS name ('ios' | 'android' | 'macos' | 'windows' | 'linux' | 'unknown')
 */
export const detectOS = (): TOSName => {
  if (typeof navigator === 'undefined') {
    return 'unknown';
  }

  const maxTouchPoints = navigator.maxTouchPoints ?? 0;
  const platform = (navigator as TNavigatorWithUAData).userAgentData?.platform?.toLowerCase();

  if (platform) {
    if (platform === 'ios') {
      return 'ios';
    }
    if (platform === 'android') {
      return 'android';
    }
    if (platform === 'macos') {
      return maxTouchPoints > 1 ? 'ios' : 'macos';
    }
    if (platform === 'windows') {
      return 'windows';
    }
    if (platform === 'linux') {
      return 'linux';
    }
  }

  const userAgent = navigator.userAgent.toLowerCase();

  if (/iphone|ipad|ipod/.test(userAgent)) {
    return 'ios';
  }
  if (/android/.test(userAgent)) {
    return 'android';
  }
  if (/macintosh|mac os x/.test(userAgent)) {
    return maxTouchPoints > 1 ? 'ios' : 'macos';
  }
  if (/windows|win32|win64/.test(userAgent)) {
    return 'windows';
  }
  if (/linux/.test(userAgent)) {
    return 'linux';
  }

  return 'unknown';
};
