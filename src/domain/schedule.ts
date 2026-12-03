import { MAX_PARTS, PAY_DAYS, type PayMode } from '../data/pricing';
import { addDays, diffDays, parseISO } from './date';

export type OffsetSlot = number | null;

export interface FitResult {
  readonly offsets: OffsetSlot[];
  readonly moved: boolean;
}

export interface AssignDayResult {
  readonly offsets: OffsetSlot[];
  readonly active: number;
  readonly changed: boolean;
}

export interface ScheduleItem {
  readonly amount: number;
  readonly offset: OffsetSlot;
  readonly date: Date | null;
}

/** Reparto exacto en soles enteros: el resto se suma de a 1 a las primeras partes. */
export function splitAmount(total: number, n: number): number[] {
  const base = Math.floor(total / n);
  const rest = total - base * n;
  return Array.from({ length: n }, (_, i) => base + (i < rest ? 1 : 0));
}

export function normalizeParts(mode: PayMode, n: number): number {
  const clamped = Math.min(Math.max(Math.trunc(Number(n)) || 1, 1), MAX_PARTS);
  return mode === '60d' ? Math.max(clamped, 2) : clamped;
}

export function defaultOffsets(mode: PayMode, n: number): number[] {
  const limit = PAY_DAYS[mode];
  if (n <= 1) return [0];
  return Array.from({ length: n }, (_, i) => Math.round((i * limit) / (n - 1)));
}

/** Las partes se ordenan por fecha y las que aún no tienen día (null) quedan al final. */
export function sortOffsets(offsets: readonly OffsetSlot[]): OffsetSlot[] {
  const set = offsets.filter((v): v is number => v !== null).sort((a, b) => a - b);
  return [...set, ...Array<null>(offsets.length - set.length).fill(null)];
}

/** Deja cada parte dentro de [0, plazo] sin repetir días; las fuera de rango vuelven al día por defecto o libre más cercano. */
export function fitOffsets(offsets: readonly OffsetSlot[], mode: PayMode, n: number): FitResult {
  const limit = PAY_DAYS[mode];
  const defaults = defaultOffsets(mode, n);
  const used = new Set<number>();
  const pending: number[] = [];

  const result: OffsetSlot[] = Array.from({ length: n }, (_, i) => {
    const v = offsets[i];
    if (v === null || v === undefined) return null;
    if (Number.isInteger(v) && v >= 0 && v <= limit && !used.has(v)) {
      used.add(v);
      return v;
    }
    pending.push(i);
    return null;
  });

  pending.forEach((i) => {
    let day = defaults[i] ?? 0;
    for (let k = 0; k <= limit && used.has(day); k += 1) {
      day = (day + 1) % (limit + 1);
    }
    used.add(day);
    result[i] = day;
  });

  return { offsets: sortOffsets(result), moved: pending.length > 0 };
}

export const isDefaultOffsets = (offsets: readonly OffsetSlot[], mode: PayMode, n: number): boolean => {
  const defaults = defaultOffsets(mode, n);
  return offsets.length === n && offsets.every((v, i) => v === defaults[i]);
};

export const firstEmpty = (offsets: readonly OffsetSlot[]): number => offsets.indexOf(null);

export function offsetsForChange(
  oldMode: PayMode,
  oldN: number,
  oldOffsets: readonly OffsetSlot[],
  newMode: PayMode,
  newN: number
): FitResult {
  if (isDefaultOffsets(oldOffsets, oldMode, oldN)) {
    return { offsets: defaultOffsets(newMode, newN), moved: false };
  }
  const base: OffsetSlot[] = oldOffsets.slice(0, newN);
  while (base.length < newN) base.push(null);
  return fitOffsets(base, newMode, newN);
}

export function offsetsForStart(
  offsets: readonly OffsetSlot[],
  oldStart: Date,
  newStart: Date,
  mode: PayMode,
  n: number
): FitResult {
  const shift = diffDays(oldStart, newStart);
  return fitOffsets(
    offsets.map((v) => (v === null ? null : v - shift)),
    mode,
    n
  );
}

export function assignDay(
  offsets: readonly OffsetSlot[],
  active: number,
  day: number,
  mode: PayMode
): AssignDayResult {
  const limit = PAY_DAYS[mode];
  if (!Number.isInteger(day) || day < 0 || day > limit) {
    return { offsets: offsets.slice(), active, changed: false };
  }
  const taken = offsets.indexOf(day);
  const next = offsets.slice();
  if (taken !== -1) next[taken] = null;
  else next[active] = day;
  const sorted = sortOffsets(next);
  const empty = firstEmpty(sorted);
  return {
    offsets: sorted,
    active: empty !== -1 ? empty : sorted.indexOf(day),
    changed: true
  };
}

export function startErrorMessage(text: string, today: Date): string {
  const d = parseISO(text);
  if (!d) return 'Escribe una fecha de inicio válida.';
  if (diffDays(today, d) < 0) return 'El inicio no puede ser anterior a hoy.';
  return '';
}

export function buildSchedule(
  total: number,
  offsets: readonly OffsetSlot[],
  start: Date
): ScheduleItem[] {
  const amounts = splitAmount(total, offsets.length);
  return offsets.map((offset, i) => ({
    amount: amounts[i] ?? 0,
    offset,
    date: offset === null ? null : addDays(start, offset)
  }));
}
