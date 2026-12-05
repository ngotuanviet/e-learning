import { createOrderCode, formatCourseDuration, formatDuration } from '@/utils';

describe('utils', () => {
  describe('createOrderCode', () => {
    it('generates an order code starting with DH- and 6 digits', () => {
      const code = createOrderCode();
      expect(code).toMatch(/^DH-\d{6}$/);
    });
  });

  describe('formatDuration', () => {
    it('returns "0 phút" for 0 or negative numbers', () => {
      expect(formatDuration(0)).toBe('0 phút');
      expect(formatDuration(-10)).toBe('0 phút');
    });

    it('formats minutes under 1 hour', () => {
      expect(formatDuration(40)).toBe('40 phút');
    });

    it('formats exact hours', () => {
      expect(formatDuration(240)).toBe('4 giờ');
    });

    it('formats hours and remaining minutes', () => {
      expect(formatDuration(95)).toBe('1 giờ 35 phút');
    });
  });

  describe('formatCourseDuration', () => {
    it('returns "0p" for 0 or negative numbers', () => {
      expect(formatCourseDuration(0)).toBe('0p');
      expect(formatCourseDuration(-5)).toBe('0p');
    });

    it('formats minutes under 1 hour', () => {
      expect(formatCourseDuration(45)).toBe('45p');
    });

    it('formats exact hours', () => {
      expect(formatCourseDuration(180)).toBe('3h');
    });

    it('formats hours and remaining minutes', () => {
      expect(formatCourseDuration(1825)).toBe('30h25p');
    });
  });
});
