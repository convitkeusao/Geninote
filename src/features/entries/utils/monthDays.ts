import { Entry, asDate, day, plus } from '../../../domain/domain';

/** A month for the calendar: what came in and went out, in all and on each day. */
export function monthDays(entries: Entry[], month: string) {
  const all = { income: 0, expense: 0 };
  const days = new Map<string, typeof all>();
  for (const e of entries) {
    if (!e.date.startsWith(month)) continue;
    const kind = plus(e) ? 'income' : 'expense';
    const total = days.get(e.date) ?? { income: 0, expense: 0 };
    total[kind] += e.amount;
    all[kind] += e.amount;
    days.set(e.date, total);
  }
  return { ...all, days };
}

/** Weeks from Monday to Sunday; '' stands for a day outside the month. */
export function weeksOf(month: string) {
  const first = asDate(month + '-01');
  const blanks = (first.getDay() + 6) % 7;
  const count = new Date(
    first.getFullYear(),
    first.getMonth() + 1,
    0,
  ).getDate();
  // At least five, so the page keeps its height in nearly every month.
  const weeks = Math.max(5, Math.ceil((blanks + count) / 7));
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (__, i) => {
      const n = week * 7 + i - blanks + 1;
      return n > 0 && n <= count
        ? month + '-' + String(n).padStart(2, '0')
        : '';
    }),
  );
}

/** The day to show first in a month: today, or the last day with entries. */
export function firstPick(entries: Entry[], month: string, today: string) {
  if (today.startsWith(month)) return today;
  const dates = entries.map(e => e.date).filter(x => x.startsWith(month));
  return dates.reduce((a, b) => (a > b ? a : b), month + '-01');
}

/** "2026-12" and -1 make "2026-11". */
export const shiftMonth = (month: string, by: number) => {
  const first = asDate(month + '-01');
  first.setMonth(first.getMonth() + by);
  return day(first).slice(0, 7);
};
