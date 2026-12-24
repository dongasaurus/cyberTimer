import { describe, expect, it } from 'vitest';
import { dialMarks, formatSetTime, formatTime, minutesText, parseDuration, parsePresets, remainingSeconds, stepSeconds, toDuration } from '../src/time.js';

describe('parseDuration', () => {
  it.each([['0:10:00', 600], ['01:02:03', 3723], ['1 day, 2:00:00', 93600], ['0:00:07.5', 7.5], [undefined, 0], ['junk', 0]])(
    '%s -> %s', (text, seconds) => expect(parseDuration(text)).toBe(seconds));
});

describe('formatTime', () => {
  it.each([[600, '10 min'], [541, '10 min'], [540, '9 min'], [60, '1 min'], [59.2, '1 min'], [59, '59 sec'], [0, '0 sec'], [7200, '120 min'], [9000, '2 h 30 min'], [10800, '3 h']])(
    'minutes: %s -> %s', (s, text) => expect(formatTime(s, 'minutes')).toBe(text));
  it.each([[435, '7:15'], [5, '0:05'], [3661, '1:01:01']])(
    'clock: %s -> %s', (s, text) => expect(formatTime(s, 'clock')).toBe(text));
});

describe('remainingSeconds', () => {
  const now = Date.parse('2026-01-01T10:00:00Z');
  const attributes = { duration: '0:10:00', remaining: '0:04:00', finishes_at: '2026-01-01T10:02:00Z' };
  it('uses the end time while active', () => expect(remainingSeconds({ state: 'active', attributes }, now)).toBe(120));
  it('uses remaining while paused', () => expect(remainingSeconds({ state: 'paused', attributes }, now)).toBe(240));
  it('uses the full duration when idle', () => expect(remainingSeconds({ state: 'idle', attributes }, now)).toBe(600));
  it('never goes below zero', () => expect(remainingSeconds({ state: 'active', attributes }, now + 1e6)).toBe(0));
});

describe('dialMarks', () => {
  const labels = (s) => dialMarks(s).map((m) => m.label).filter(Boolean).join(' ');
  it('labels every minute of a short timer', () => expect(labels(600)).toBe('0 1 2 3 4 5 6 7 8 9'));
  it('labels an hour like a clock face', () => {
    expect(labels(3600)).toBe('0 5 10 15 20 25 30 35 40 45 50 55');
    expect(dialMarks(3600)).toHaveLength(60);
    expect(dialMarks(3600).find((m) => m.label === '15').angle).toBe(90);
  });
  it('stays readable at any length', () => {
    for (const s of [1, 45, 60, 90, 150, 450, 900, 1500, 5400, 7200, 28800, 86400, 400000]) {
      expect(dialMarks(s).filter((m) => m.label).length).toBeLessThanOrEqual(12);
      expect(dialMarks(s).length).toBeLessThanOrEqual(60);
    }
  });
  it('handles no duration', () => expect(dialMarks(0)).toEqual([]));
});

describe('setting the time', () => {
  it.each([[600, 1, 660], [600, -1, 540], [90, 1, 120], [90, -1, 60], [30, 1, 60], [60, -1, 60], [86400, 1, 86400]])(
    'step %s by %s -> %s', (s, direction, next) => expect(stepSeconds(s, direction)).toBe(next));
  it.each([[600, '10 min'], [90, '1.5 min'], [60, '1 min'], [30, '30 sec'], [9000, '2 h 30 min']])(
    'a waiting timer shows %s sec exactly, as %s', (s, text) => expect(formatSetTime(s, 'minutes')).toBe(text));
  it.each([[600, '10'], [90, '1.5'], [100, '1.67']])('%s sec shows as %s min', (s, text) => expect(minutesText(s)).toBe(text));
  it.each([[90, '0:01:30'], [600, '0:10:00'], [7265, '2:01:05']])('%s -> %s', (s, text) => expect(toDuration(s)).toBe(text));
  it('reads quick times from a list, text or the editor', () => {
    expect(parsePresets([30, 5, 5])).toEqual([5, 30]);
    expect(parsePresets('5, 10, soup, -1')).toEqual([5, 10]);
    expect(parsePresets(['15', '2'])).toEqual([2, 15]);
    expect(parsePresets('')).toEqual([]);
  });
});
