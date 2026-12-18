import { Data, Wallet, balance, plus } from '../../../domain/domain';

/** Goals end with a month: "05/2027". */
export const monthOf = (date: string) =>
  date.slice(5, 7) + '/' + date.slice(0, 4);
export const monthEnd = (date: string) =>
  date.slice(0, 8) +
  new Date(Number(date.slice(0, 4)), Number(date.slice(5, 7)), 0).getDate();
const monthsTo = (due: string, today: string) =>
  (Number(due.slice(0, 4)) - Number(today.slice(0, 4))) * 12 +
  Number(due.slice(5, 7)) -
  Number(today.slice(5, 7));

export function goalPlan(data: Data, goal: Wallet, today: string) {
  const saved = balance(data, goal);
  const target = goal.target || 0;
  const missing = Math.max(0, target - saved);
  const months = goal.due ? monthsTo(goal.due, today) : undefined;
  let monthly = 0;
  if (missing && months !== undefined && months >= 0) {
    const exact = missing / Math.max(1, months);
    // A round amount that is still enough.
    const step = exact < 1_000_000 ? 10_000 : 100_000;
    monthly = Math.min(missing, Math.ceil(exact / step) * step);
  }
  return {
    saved,
    target,
    missing,
    months,
    monthly,
    ratio: target ? saved / target : 0,
    percent: Math.max(0, Math.min(100, Math.floor((saved / target) * 100))),
  };
}
/** The day the savings last reached the target; none if they did from the start. */
export function reachedOn(data: Data, goal: Wallet) {
  let left = goal.opening - (goal.target || 0);
  let date: string | undefined;
  for (const e of data.entries
    .filter(x => x.wallet === goal.id)
    .sort((a, b) => a.date.localeCompare(b.date))) {
    const before = left;
    left += plus(e) ? e.amount : -e.amount;
    if (before < 0 && left >= 0) date = e.date;
  }
  return left >= 0 ? date : undefined;
}
