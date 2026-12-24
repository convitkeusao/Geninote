import { Entry, asDate, day, monthName, sum } from '../../../domain/domain';

type Kind = 'income' | 'expense';

/** The first and last day of the month this day is in. */
export function monthRange(date: string) {
  const last = asDate(date);
  last.setDate(1);
  last.setMonth(last.getMonth() + 1, 0);
  return { from: date.slice(0, 8) + '01', to: day(last) };
}

/** What a month's income or spending adds up to, and its categories from the largest. */
export function reportData(entries: Entry[], date: string, kind: Kind) {
  const list = entries.filter(
    e => e.kind === kind && e.date.startsWith(date.slice(0, 7)),
  );
  const total = sum(list);
  const buckets = new Map<string, Entry[]>();
  for (const e of list)
    buckets.set(e.category, [...(buckets.get(e.category) ?? []), e]);
  const slices = Array.from(buckets, ([category, items]) => ({
    category,
    items,
    amount: sum(items),
    share: total ? sum(items) / total : 0,
  })).sort((a, b) => b.amount - a.amount);
  return { total, slices };
}
export function percentage(share: number) {
  if (share > 0 && share < 0.01) return '<1%';
  if (share < 1 && share > 0.99) return '>99%';
  return Math.round(share * 100) + '%';
}

/**
 * The same total one month earlier. While a month is still running only as many
 * days of the earlier one count, or it would always look like less.
 */
export function compare(
  entries: Entry[],
  date: string,
  kind: Kind,
  today = day(),
) {
  const { from, to } = monthRange(date);
  const before = asDate(from);
  before.setDate(0);
  const last = monthRange(day(before));
  const running = from <= today && today < to;
  let until = last.to;
  if (running) {
    const same = last.from.slice(0, 8) + today.slice(8);
    if (same < until) until = same;
  }
  return {
    name:
      (running ? 'cùng kỳ ' : '') + monthName(last.from, today).toLowerCase(),
    total: sum(
      entries.filter(
        e => e.kind === kind && e.date >= last.from && e.date <= until,
      ),
    ),
  };
}
