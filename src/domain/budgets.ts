// Monthly budgets.
import { type Budget, type Data } from './types';
import { day, money, percentOf } from './format';
import { uid, spent, upsert } from './ledger';

/** Budgets to warn about, the fullest first, each with what to say. */
export const nearBudgets = (data: Data, alerts: Budget[]) =>
  alerts
    .map(budget => {
      const used = spent(data, budget);
      const ratio = used / budget.limit;
      const text =
        ratio > 1
          ? 'Vượt ' + money(used - budget.limit)
          : ratio === 1
          ? 'Đã dùng hết'
          : 'Đã dùng ' + percentOf(used, budget.limit) + '%';
      return { budget, ratio, text };
    })
    .sort((a, b) => b.ratio - a.ratio);

export function deriveBudgetSummary(
  data: Data,
  month: string,
): {
  selected: Budget[];
  max: number;
  total: number;
  percent: number;
} {
  const selected = data.budgets.filter(budget => budget.month === month);
  const max = selected.reduce((total, budget) => total + budget.limit, 0);
  const total = selected.reduce((sum, budget) => sum + spent(data, budget), 0);
  return { selected, max, total, percent: max ? total / max : 0 };
}

/** A day of the month Ngân sách opens on: this one, or the newest one that has a budget. */
export function budgetDay(data: Data, today = day()) {
  const newest = data.budgets
    .map(b => b.month)
    .filter(month => month <= today.slice(0, 7))
    .sort()
    .pop();
  return !newest || newest === today.slice(0, 7) ? today : newest + '-01';
}

/** Repeats a category's newest budget in every month since, up to this one. */
export function carryBudgets(data: Data, today = day()): Data {
  const added: Budget[] = [];
  for (const category of data.repeatBudgets ?? []) {
    const last = data.budgets
      .filter(b => b.category === category)
      .reduce<Budget | undefined>(
        (a, b) => (a && a.month > b.month ? a : b),
        undefined,
      );
    if (!last) continue;
    const date = new Date(last.month + '-01T12:00:00');
    for (;;) {
      date.setMonth(date.getMonth() + 1);
      const month = day(date).slice(0, 7);
      if (month > today.slice(0, 7)) break;
      added.push({ ...last, id: uid(), month });
    }
  }
  return added.length
    ? { ...data, budgets: [...data.budgets, ...added] }
    : data;
}
const repeating = (data: Data, category: string, on: boolean) => [
  ...(data.repeatBudgets ?? []).filter(x => x !== category),
  ...(on ? [category] : []),
];
export const withBudget = (
  data: Data,
  budget: Budget,
  repeat: boolean,
  today = day(),
) =>
  carryBudgets(
    {
      ...data,
      budgets: upsert(data.budgets, budget),
      repeatBudgets: repeating(data, budget.category, repeat),
    },
    today,
  );
/** Deleting the newest budget of a category also ends its repeat. */
export function withoutBudget(data: Data, budget: Budget): Data {
  const { id, category, month } = budget;
  const newer = data.budgets.some(
    b => b.category === category && b.month > month,
  );
  return {
    ...data,
    budgets: data.budgets.filter(b => b.id !== id),
    repeatBudgets: repeating(
      data,
      category,
      newer && !!data.repeatBudgets?.includes(category),
    ),
  };
}
