export const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'] as const;
export const MONTHS_LONG = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre'
] as const;
export const WEEKDAYS_SHORT = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'] as const;
export const WEEKDAYS_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'] as const;

/** Fechas como día de calendario local a mediodía: no dependen de la zona horaria ni del cambio de hora. */
export const dayAt = (y: number, m: number, d: number): Date => new Date(y, m, d, 12);

export const startOfToday = (now?: Date): Date => {
  const t = now ?? new Date();
  return dayAt(t.getFullYear(), t.getMonth(), t.getDate());
};

const pad2 = (n: number): string => String(n).padStart(2, '0');

export const toISO = (d: Date): string =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

export function parseISO(text: string | null | undefined): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text || '');
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]) - 1;
  const day = Number(m[3]);
  const d = dayAt(year, month, day);
  return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day ? d : null;
}

export const addDays = (d: Date, n: number): Date =>
  dayAt(d.getFullYear(), d.getMonth(), d.getDate() + n);

export const diffDays = (a: Date, b: Date): number =>
  Math.round((b.getTime() - a.getTime()) / 86400000);

export function addMonths(d: Date, n: number): Date {
  const total = d.getMonth() + n;
  const year = d.getFullYear() + Math.floor(total / 12);
  const month = ((total % 12) + 12) % 12;
  const lastDay = dayAt(year, month + 1, 0).getDate();
  return dayAt(year, month, Math.min(d.getDate(), lastDay));
}

export interface FormatDateOptions {
  weekday?: boolean;
  year?: boolean;
}

export function formatDate(d: Date, opts: FormatDateOptions = {}): string {
  const weekday = opts.weekday !== false;
  let parts: Intl.DateTimeFormatPart[] | null = null;
  try {
    parts = new Intl.DateTimeFormat('es-PE', {
      weekday: weekday ? 'short' : undefined,
      day: 'numeric',
      month: 'short',
      year: opts.year ? 'numeric' : undefined
    }).formatToParts(d);
  } catch {
    parts = null;
  }

  const pick = (type: Intl.DateTimeFormatPartTypes): string => {
    const p = parts?.find((x) => x.type === type);
    return p ? p.value.replace(/\./g, '') : '';
  };

  const text = [
    weekday ? pick('weekday') || WEEKDAYS_SHORT[d.getDay()] : '',
    pick('day') || String(d.getDate()),
    pick('month') || MONTHS_SHORT[d.getMonth()],
    opts.year ? pick('year') || String(d.getFullYear()) : ''
  ];
  return text.filter(Boolean).join(' ');
}

/** 42 días (6 semanas, lunes primero) que cubren el mes completo sin cambiar de altura. */
export function monthGrid(year: number, month: number): Date[] {
  const first = dayAt(year, month, 1);
  const lead = (first.getDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) => dayAt(year, month, 1 - lead + i));
}

export const monthIndex = (d: Date): number => d.getFullYear() * 12 + d.getMonth();
