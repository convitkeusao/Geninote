import { Data, Wallet, balance, percentOf } from '../../../domain/domain';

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
    percent: Math.max(0, Math.min(100, percentOf(saved, target))),
  };
}
/** "05/2027 · còn 5 tháng" */
export const goalDue = (due: string, months: number) =>
  monthOf(due) +
  ' · ' +
  (months > 0
    ? 'còn ' + months + ' tháng'
    : months === 0
    ? 'trong tháng này'
    : 'đã quá hạn');
