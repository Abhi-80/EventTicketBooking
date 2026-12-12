import { formatDateTime, formatPrice } from './format';

describe('formatPrice', () => {
  it('formats rupees with Indian digit grouping', () => {
    expect(formatPrice(150000)).toBe('₹1,50,000.00');
  });

  it('keeps two decimals for small amounts', () => {
    expect(formatPrice(650)).toBe('₹650.00');
  });
});

describe('formatDateTime', () => {
  it('shows day, month, year and time', () => {
    const text = formatDateTime('2026-12-14T19:30:00+05:30');
    expect(text).toContain('Dec');
    expect(text).toContain('2026');
  });
});
