import { describe, expect, it } from 'vitest';
import { formatDate } from './format-date';

describe('formatDate', () => {
  it('formats dates for the requested locale', () => {
    expect(formatDate('en', '2026-12-04T00:00:00Z', { year: 'numeric' })).toContain('2026');
  });
});
