import { describe, expect, it } from 'vitest';
import { addDays, addMonths, dayAt, diffDays, monthGrid, parseISO, toISO } from '../src/domain/date';
import {
  assignDay,
  buildSchedule,
  defaultOffsets,
  fitOffsets,
  normalizeParts,
  offsetsForChange,
  offsetsForStart,
  sortOffsets,
  splitAmount,
  startErrorMessage
} from '../src/domain/schedule';

describe('date domain helpers', () => {
  it('parses valid ISO dates and rejects invalid calendar dates', () => {
    const valid = parseISO('2026-12-02');
    expect(valid).not.toBeNull();
    expect(toISO(valid!)).toBe('2026-12-02');

    expect(parseISO('2026-02-30')).toBeNull();
    expect(parseISO('2026-13-01')).toBeNull();
    expect(parseISO('not-a-date')).toBeNull();
    expect(parseISO('')).toBeNull();
  });

  it('clamps month-end dates correctly in addMonths (including leap years)', () => {
    expect(toISO(addMonths(dayAt(2026, 0, 31), 1))).toBe('2026-02-28');
    expect(toISO(addMonths(dayAt(2028, 0, 31), 1))).toBe('2028-02-29');
    expect(toISO(addMonths(dayAt(2026, 11, 15), 8))).toBe('2027-08-15');
  });

  it('builds a fixed 42-day grid starting on Monday', () => {
    const grid = monthGrid(2026, 11); // diciembre 2026 (1 dic es martes)
    expect(grid).toHaveLength(42);
    expect(grid[0]!.getDay()).toBe(1); // lunes
    expect(toISO(grid[1]!)).toBe('2026-12-01');
  });
});

describe('payment schedule logic', () => {
  it('splits integer amounts with exact sum and remainder on first parts', () => {
    expect(splitAmount(1277, 3)).toEqual([426, 426, 425]);
    expect(splitAmount(1277, 2)).toEqual([639, 638]);
    expect(splitAmount(3390, 3)).toEqual([1130, 1130, 1130]);
    expect(splitAmount(2199, 1)).toEqual([2199]);
  });

  it('normalizes parts count respecting 60d minimum of 2 parts', () => {
    expect(normalizeParts('30d', 1)).toBe(1);
    expect(normalizeParts('30d', 3)).toBe(3);
    expect(normalizeParts('30d', 9)).toBe(3);
    expect(normalizeParts('60d', 1)).toBe(2);
    expect(normalizeParts('60d', 2)).toBe(2);
    expect(normalizeParts('60d', 3)).toBe(3);
  });

  it('computes default evenly distributed offsets', () => {
    expect(defaultOffsets('30d', 1)).toEqual([0]);
    expect(defaultOffsets('30d', 2)).toEqual([0, 30]);
    expect(defaultOffsets('30d', 3)).toEqual([0, 15, 30]);
    expect(defaultOffsets('60d', 2)).toEqual([0, 60]);
    expect(defaultOffsets('60d', 3)).toEqual([0, 30, 60]);
  });

  it('sorts numeric offsets ascending and pushes nulls to the end', () => {
    expect(sortOffsets([30, null, 5])).toEqual([5, 30, null]);
  });

  it('fits out-of-range and duplicate offsets without collisions', () => {
    const res = fitOffsets([0, 45, 45], '30d', 3);
    expect(res.moved).toBe(true);
    expect(res.offsets).toHaveLength(3);
    expect(new Set(res.offsets).size).toBe(3);
    res.offsets.forEach((v) => {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(30);
    });
  });

  it('preserves user-picked dates when switching mode if they still fit', () => {
    const res = offsetsForChange('60d', 3, [2, 20, 50], '30d', 3);
    expect(res.moved).toBe(true);
    expect(res.offsets).toEqual([2, 20, 30]);
  });

  it('shifts picked offsets when start date moves', () => {
    const oldStart = dayAt(2026, 11, 2);
    const newStart = addDays(oldStart, 5);
    const res = offsetsForStart([10, 20], oldStart, newStart, '30d', 2);
    expect(res.moved).toBe(false);
    expect(res.offsets).toEqual([5, 15]);
  });

  it('toggles picked days cleanly with assignDay', () => {
    const first = assignDay([0, 15, 30], 1, 10, '30d');
    expect(first.changed).toBe(true);
    expect(first.offsets).toEqual([0, 10, 30]);

    const release = assignDay(first.offsets, 0, 10, '30d');
    expect(release.offsets).toEqual([0, 30, null]);
    expect(release.active).toBe(2);

    const outOfRange = assignDay(first.offsets, 0, 40, '30d');
    expect(outOfRange.changed).toBe(false);
  });

  it('validates start date against today', () => {
    const today = dayAt(2026, 11, 2);
    expect(startErrorMessage('2026-12-02', today)).toBe('');
    expect(startErrorMessage('2026-12-03', today)).toBe('');
    expect(startErrorMessage('2026-12-01', today)).toContain('anterior a hoy');
    expect(startErrorMessage('invalid', today)).toContain('válida');
  });

  it('builds complete schedule with dates and amounts', () => {
    const start = dayAt(2026, 11, 2);
    const schedule = buildSchedule(1277, [0, 15, 30], start);
    expect(schedule.map((s) => s.amount)).toEqual([426, 426, 425]);
    expect(diffDays(start, schedule[2]!.date!)).toBe(30);
  });
});
