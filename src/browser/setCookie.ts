import type { ICookieOptions } from './interfaces/setCookie.js';

const INVALID_COOKIE_ATTR_PATTERN = /[;\r\n]/;

/**
 * Set a browser cookie
 *
 * @param name Cookie name
 * @param value Cookie value
 * @param options Cookie options (days, maxAge, path, domain, secure, sameSite, partitioned)
 * @returns void
 */
export const setCookie = (name: string, value: string, options?: ICookieOptions): void => {
  const path = options?.path ?? '/';
  if (INVALID_COOKIE_ATTR_PATTERN.test(path)) {
    throw new RangeError('Invalid cookie path: must not contain ";", "\\r", or "\\n"');
  }

  if (options?.domain !== undefined && INVALID_COOKIE_ATTR_PATTERN.test(options.domain)) {
    throw new RangeError('Invalid cookie domain: must not contain ";", "\\r", or "\\n"');
  }

  let cookieString = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;

  if (options?.days !== undefined) {
    const expires = new Date(Date.now() + options.days * 86400000).toUTCString();
    cookieString += `; expires=${expires}`;
  }

  if (options?.maxAge !== undefined) {
    if (!Number.isFinite(options.maxAge)) {
      throw new RangeError('Invalid cookie maxAge: must be a finite number');
    }
    cookieString += `; max-age=${Math.trunc(options.maxAge)}`;
  }

  cookieString += `; path=${path}`;

  if (options?.domain) {
    cookieString += `; domain=${options.domain}`;
  }

  if (options?.secure) {
    cookieString += '; secure';
  }

  if (options?.sameSite) {
    cookieString += `; samesite=${options.sameSite}`;
  }

  if (options?.partitioned) {
    cookieString += '; partitioned';
  }

  document.cookie = cookieString;
};
