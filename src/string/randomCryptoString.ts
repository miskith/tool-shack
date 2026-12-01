const DEFAULT_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const UINT32_RANGE = 0x1_0000_0000;
const MAX_UINT32_BATCH = 16384;

/**
 * Generate cryptographically secure random string using crypto.getRandomValues
 *
 * Uses rejection sampling to avoid modulo bias. Returns an empty string for non-positive lengths or empty charsets.
 *
 * @param length Desired length of random string
 * @param charset Character set to use (defaults to alphanumeric)
 * @returns Cryptographically secure random string
 */
export const randomCryptoString = (length = 16, charset: string = DEFAULT_CHARSET): string => {
  const targetLength = Math.floor(length);
  const charsetLength = charset.length;

  if (!Number.isFinite(targetLength) || targetLength <= 0 || charsetLength === 0) {
    return '';
  }

  if (charsetLength === 1) {
    return charset.repeat(targetLength);
  }

  const maxValid = UINT32_RANGE - (UINT32_RANGE % charsetLength);
  let result = '';

  while (result.length < targetLength) {
    const remaining = targetLength - result.length;
    const randomValues = new Uint32Array(Math.min(remaining, MAX_UINT32_BATCH));
    crypto.getRandomValues(randomValues);

    for (const value of randomValues) {
      if (value < maxValid) {
        result += charset.charAt(value % charsetLength);
        if (result.length === targetLength) {
          break;
        }
      }
    }
  }

  return result;
};
