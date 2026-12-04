/** Gregorian → Ethiopian calendar conversion. Tested against known reference dates. */

export type EthiopianDate = Readonly<{ year: number; month: number; day: number }>;

const MONTH_NAMES = [
  'Meskerem',
  'Tikimt',
  'Hidar',
  'Tahsas',
  'Tir',
  'Yekatit',
  'Megabit',
  'Miyazya',
  'Ginbot',
  'Sene',
  'Hamle',
  'Nehase',
  'Pagume',
] as const;

const MS_PER_DAY = 86_400_000;

/**
 * 1 Meskerem of Ethiopian year Y falls on 11 September of Gregorian year Y+7,
 * or 12 September when the following Gregorian year is a leap year.
 */
function ethiopianNewYear(ethiopianYear: number): number {
  const gcy = ethiopianYear + 7;
  const day = (gcy + 1) % 4 === 0 ? 12 : 11;
  return Date.UTC(gcy, 8, day);
}

/** Converts a JS Date to the Ethiopian calendar. */
export function toEthiopianDate(date: Date): EthiopianDate {
  const utc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  let year = date.getFullYear() - 7;
  if (utc < ethiopianNewYear(year)) year -= 1;
  const dayOfYear = Math.floor((utc - ethiopianNewYear(year)) / MS_PER_DAY) + 1;
  return {
    year,
    month: Math.floor((dayOfYear - 1) / 30) + 1,
    day: ((dayOfYear - 1) % 30) + 1,
  };
}

export function formatEthiopianDate(date: Date): string {
  const et = toEthiopianDate(date);
  return `${et.day} ${MONTH_NAMES[et.month - 1]} ${et.year}`;
}
