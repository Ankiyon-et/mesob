import { describe, expect, it } from 'vitest';
import { formatEthiopianDate, toEthiopianDate } from './ethiopian-date';

describe('toEthiopianDate', () => {
  it('converts the Ethiopian new year correctly', () => {
    // 11 Sep 2024 = 1 Meskerem 2017
    expect(toEthiopianDate(new Date(2024, 8, 11))).toEqual({ year: 2017, month: 1, day: 1 });
  });

  it('converts a mid-year date correctly', () => {
    // 27 Jan 2024 = 18 Tir 2016
    expect(toEthiopianDate(new Date(2024, 0, 27))).toEqual({ year: 2016, month: 5, day: 18 });
  });

  it('formats with month names', () => {
    expect(formatEthiopianDate(new Date(2024, 8, 11))).toBe('1 Meskerem 2017');
  });
});
