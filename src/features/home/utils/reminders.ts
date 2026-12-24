import {
  Budget,
  Data,
  type DebtPerson,
  dueText,
  labels,
  money,
} from '../../../domain/domain';
import { nearBudgets } from '../../../domain/finance';

export type Reminder = {
  id: string;
  kind: DebtPerson['kind'] | 'budget';
  title: string;
  detail: string;
  /** Overdue, or nothing left. */
  late: boolean;
};

/** Everything that needs a look. Debts have a date, so they come first. */
export const homeReminders = (
  data: Data,
  debts: DebtPerson[],
  alerts: Budget[],
  today: string,
): Reminder[] => [
  ...debts.map(x => ({
    id: x.id,
    kind: x.kind,
    title:
      x.kind === 'debt'
        ? 'Bạn nợ ' + x.name + ' ' + money(x.amount)
        : x.name + ' nợ bạn ' + money(x.amount),
    detail: dueText(x.due!, today),
    late: x.due! < today,
  })),
  ...nearBudgets(data, alerts).map(({ budget, ratio, text }) => ({
    id: budget.id,
    kind: 'budget' as const,
    title: 'Ngân sách ' + labels[budget.category],
    detail: text,
    late: ratio >= 1,
  })),
];
