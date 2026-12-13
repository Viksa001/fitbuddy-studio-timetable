import { dayLabel, dayOf, dayShort, formatHours, formatTime, toMinutes } from './time';

describe('time helpers', () => {
  it('turns API times into minutes since midnight, with or without seconds', () => {
    expect(toMinutes('18:30:00')).toBe(1110);
    expect(toMinutes('07:05')).toBe(425);
    expect(toMinutes('00:00')).toBe(0);
  });

  it('gives NaN for anything that is not a time', () => {
    expect(toMinutes('')).toBeNaN();
    expect(toMinutes('7:00')).toBeNaN();
    expect(toMinutes('25:00')).toBeNaN();
    expect(toMinutes('noon')).toBeNaN();
  });

  it('formats minutes back to HH:mm', () => {
    expect(formatTime(1110)).toBe('18:30');
    expect(formatTime(425)).toBe('07:05');
  });

  it('formats weekly hours without needless decimals', () => {
    expect(formatHours(120)).toBe('2');
    expect(formatHours(90)).toBe('1.5');
    expect(formatHours(0)).toBe('0');
  });

  it('knows the weekday of a date, Monday first', () => {
    expect(dayOf(new Date(2026, 11, 14))).toBe('MONDAY');   // 14 Dec 2026
    expect(dayOf(new Date(2026, 11, 13))).toBe('SUNDAY');   // getDay() is 0 for Sunday
  });

  it('labels days for people', () => {
    expect(dayLabel('WEDNESDAY')).toBe('Wednesday');
    expect(dayShort('WEDNESDAY')).toBe('Wed');
  });
});
