import {
  formatJobType,
  formatSalary,
  formatRelativeDate,
  getInitials,
  getAvatarTone,
  safeExternalUrl,
  getApiErrorMessage,
  STATUS_META
} from './formatters';

describe('formatters utilities', () => {
  test('formatJobType maps known employment types cleanly', () => {
    expect(formatJobType('full-time')).toBe('Full-time');
    expect(formatJobType('part-time')).toBe('Part-time');
    expect(formatJobType('internship')).toBe('Internship');
    expect(formatJobType('contract')).toBe('Contract');
    expect(formatJobType(undefined)).toBe('Full-time');
  });

  test('formatSalary handles ranges, bounds, and empty values', () => {
    expect(formatSalary(90000, 130000)).toBe('$90k – $130k');
    expect(formatSalary(85500, null)).toBe('From $85.5k');
    expect(formatSalary(null, 120000)).toBe('Up to $120k');
    expect(formatSalary(null, null)).toBeNull();
    expect(formatSalary(0, 0)).toBeNull();
  });

  test('formatRelativeDate formats today and invalid values safely', () => {
    expect(formatRelativeDate(new Date().toISOString())).toBe('Today');
    expect(formatRelativeDate(null)).toBe('Recently');
    expect(formatRelativeDate('not-a-date')).toBe('Recently');
  });

  test('getInitials extracts one or two uppercase letters', () => {
    expect(getInitials('Acme Labs')).toBe('AL');
    expect(getInitials('Stripe')).toBe('ST');
    expect(getInitials('')).toBe('JP');
  });

  test('getAvatarTone returns consistent style tokens', () => {
    const toneA = getAvatarTone('Acme Labs');
    const toneB = getAvatarTone('Acme Labs');
    expect(toneA).toEqual(toneB);
    expect(toneA).toHaveProperty('bg');
    expect(toneA).toHaveProperty('color');
  });

  test('safeExternalUrl allows http/https and blocks unsafe protocols', () => {
    expect(safeExternalUrl('https://example.com/careers')).toBe('https://example.com/careers');
    expect(safeExternalUrl('example.com')).toBe('https://example.com/');
    expect(safeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(safeExternalUrl('')).toBeNull();
  });

  test('STATUS_META covers all application pipeline statuses', () => {
    expect(Object.keys(STATUS_META)).toEqual([
      'applied',
      'under_review',
      'shortlisted',
      'hired',
      'rejected'
    ]);
  });

  test('getApiErrorMessage surfaces helpful message for unreachable API', () => {
    expect(getApiErrorMessage({ response: { data: { message: 'Invalid credentials.' } } }, 'Fallback')).toBe('Invalid credentials.');
    expect(getApiErrorMessage({ message: 'Network Error' }, 'Fallback', 'https://api.example.com/api')).toContain('Cannot reach https://api.example.com/api');
  });
});
