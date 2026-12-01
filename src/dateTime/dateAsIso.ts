/**
 * Format a Date as local calendar date-time with numeric timezone offset
 *
 * Output shape: `YYYY-MM-DDTHH:mm:ss±HH:mm` (no milliseconds, not UTC `Z`).
 *
 * @param date Date to format
 * @returns Local ISO-like string with timezone offset
 */
export const dateAsIso = (date: Date): string => {
  if (Number.isNaN(date.getTime())) {
    throw new RangeError('Invalid Date');
  }

  const timezoneOffset = date.getTimezoneOffset();
  const year = date.getFullYear();
  const formattedYear =
    year < 0 ? `-${`${Math.abs(year)}`.padStart(4, '0')}` : `${year}`.padStart(4, '0');

  let isoFormat = '';
  isoFormat += `${formattedYear}-${padNumber(date.getMonth() + 1)}-${padNumber(date.getDate())}`;
  isoFormat += `T${padNumber(date.getHours())}:${padNumber(date.getMinutes())}:${padNumber(
    date.getSeconds(),
  )}`;
  isoFormat += `${timezoneOffset <= 0 ? '+' : '-'}${padNumber(
    Math.floor(Math.abs(timezoneOffset) / 60),
  )}:${padNumber(Math.abs(timezoneOffset) % 60)}`;

  return isoFormat;
};

const padNumber = (number: number): string => `${number}`.padStart(2, '0');
