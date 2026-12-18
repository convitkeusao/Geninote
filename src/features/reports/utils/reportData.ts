import {
  Entry,
  asDate,
  day,
  dayName,
  monthName,
  monthTitle,
  pretty,
  shortMoney,
  sum,
} from '../../../domain/domain';
export function period(date: string, mode: number) {
  const a = asDate(date),
    b = asDate(date);
  if (mode === 1) {
    a.setDate(a.getDate() - ((a.getDay() + 6) % 7));
    b.setTime(a.getTime());
    b.setDate(b.getDate() + 6);
  }
  if (mode === 2) {
    a.setDate(1);
    b.setMonth(b.getMonth() + 1, 0);
  }
  const from = day(a),
    to = day(b);
  return {
    from,
    to,
    title:
      mode === 2
        ? monthTitle(from)
        : mode === 1
        ? pretty(from).slice(0, 5) + ' – ' + pretty(to).slice(0, 5)
        : dayName(from),
  };
}

export function shiftPeriod(
  date: string,
  mode: number,
  delta: number,
  today = day(),
) {
  const dt = asDate(period(date, mode).from);
  if (mode === 2) dt.setMonth(dt.getMonth() + delta);
  else dt.setDate(dt.getDate() + delta * (mode === 1 ? 7 : 1));
  const next = day(dt);
  return next > today ? today : next;
}

export function reportData(
  entries: Entry[],
  date: string,
  mode: number,
  kind: 'income' | 'expense',
) {
  const range = period(date, mode);
  const list = entries.filter(
    e =>
      e.date >= range.from &&
      e.date <= range.to &&
      (e.kind === 'income' || e.kind === 'expense'),
  );
  const income = sum(list.filter(e => e.kind === 'income'));
  const expense = sum(list.filter(e => e.kind === 'expense'));
  const group = list.filter(e => e.kind === kind);
  const total = kind === 'income' ? income : expense;
  const buckets = new Map<string, Entry[]>();
  for (const e of group) {
    const bucket = buckets.get(e.category);
    if (bucket) bucket.push(e);
    else buckets.set(e.category, [e]);
  }
  const parts = Array.from(buckets, ([category, items]) => ({
    category,
    items,
    amount: sum(items),
  })).sort((a, b) => b.amount - a.amount);
  let offset = 0;
  const slices = parts.map(part => {
    const share = total ? part.amount / total : 0;
    const slice = { ...part, share, offset };
    offset += share;
    return slice;
  });
  return {
    ...range,
    list,
    group,
    total,
    income,
    expense,
    net: income - expense,
    slices,
  };
}
export function percentage(share: number) {
  if (share > 0 && share < 0.01) return '<1%';
  if (share < 1 && share > 0.99) return '>99%';
  return Math.round(share * 100) + '%';
}

/**
 * The same total one period earlier. While a period is still running only as many
 * days of the earlier one count, or it would always look like less.
 */
export function compare(
  entries: Entry[],
  date: string,
  mode: number,
  kind: 'income' | 'expense',
  today = day(),
) {
  const { from, to } = period(date, mode);
  const before = asDate(from);
  before.setDate(before.getDate() - 1);
  const last = period(day(before), mode);
  const running = from <= today && today < to;
  let until = last.to;
  if (running) {
    const passed = Math.round(
      (asDate(today).getTime() - asDate(from).getTime()) / 86_400_000,
    );
    const end = asDate(last.from);
    end.setDate(end.getDate() + passed);
    if (day(end) < until) until = day(end);
  }
  const name =
    mode === 2
      ? monthName(last.from, today).toLowerCase()
      : mode === 1
      ? 'tuần trước'
      : from === today
      ? 'hôm qua'
      : 'ngày trước đó';
  return {
    name: (running ? 'cùng kỳ ' : '') + name,
    total: sum(
      entries.filter(
        e => e.kind === kind && e.date >= last.from && e.date <= until,
      ),
    ),
  };
}
/** A round amount for the top line of a chart, at or above the highest bar. */
export function axisTop(most: number) {
  if (!most) return 1_000_000;
  const unit = Math.max(1000, 10 ** Math.floor(Math.log10(most)));
  return unit * [1, 2, 5, 10].find(n => n * unit >= most)!;
}
/** "500k", "2,5tr" */
export const tick = (amount: number) => shortMoney(amount).replace(' ', '');
