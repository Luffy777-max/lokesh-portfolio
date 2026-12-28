import { describe, expect, it } from 'vitest';
import { formatIsoDate } from './dates';

describe('formatIsoDate', () => {
  it('renders an ISO date without timezone drift', () => {
    expect(formatIsoDate('2026-12-29')).toBe('29 Dec 2026');
    expect(formatIsoDate('2026-01-05')).toBe('5 Jan 2026');
  });

  it('passes anything unexpected straight through', () => {
    expect(formatIsoDate('sometime in December')).toBe('sometime in December');
    expect(formatIsoDate('2026-13-01')).toBe('2026-13-01');
    expect(formatIsoDate('')).toBe('');
  });
});
