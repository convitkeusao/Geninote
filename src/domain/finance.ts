import { walletColors } from '../theme/colors';
import {
  balance,
  Budget,
  Data,
  Entry,
  day,
  labels,
  money,
  plus,
  pretty,
  spent,
  sum,
  transactions,
  uid,
  upgradeWallets,
  upsert,
  validate,
} from './domain';
import { parseVoiceTransaction } from './parser';

export type FinanceDerived = {
  currentBudgets: Budget[];
  /** Money in ordinary wallets. Debts, loans and savings are kept apart. */
  available: number;
  /** Total still owed, as a positive amount. */
  debt: number;
  /** Still owed to me. */
  lent: number;
  /** Put aside in goals. */
  saved: number;
  entries: Entry[];
  walletNames: Map<string, string>;
  alerts: Budget[];
};

export function deriveFinanceData(
  data: Data | undefined,
  month: string,
): FinanceDerived {
  if (!data) {
    return {
      currentBudgets: [],
      available: 0,
      debt: 0,
      lent: 0,
      saved: 0,
      entries: [],
      walletNames: new Map(),
      alerts: [],
    };
  }

  const currentBudgets = data.budgets.filter(budget => budget.month === month);
  const totals = { available: 0, debt: 0, lent: 0, saved: 0 };
  for (const wallet of data.wallets) {
    const left = balance(data, wallet);
    if (wallet.kind === 'debt') totals.debt -= left;
    else if (wallet.kind === 'lent') totals.lent += left;
    else if (wallet.kind === 'goal') totals.saved += left;
    else totals.available += left;
  }
  // ISO dates sort correctly as plain text, which is far faster than localeCompare.
  const entries = transactions(data).sort((a, b) =>
    a.date < b.date ? 1 : a.date > b.date ? -1 : 0,
  );
  const walletNames = new Map(
    data.wallets.map(wallet => [wallet.id, wallet.name]),
  );
  const alerts = currentBudgets.filter(
    budget => spent(data, budget) >= budget.limit * 0.8,
  );

  return { currentBudgets, ...totals, entries, walletNames, alerts };
}

export type EntryDraft = {
  type: 'entry';
  item: Entry;
};

export function createEntryDraft(
  data: Data,
  isIncome: boolean,
  text = '',
): EntryDraft | null {
  const parsed = parseVoiceTransaction(text);
  if (text && !parsed) return null;

  const kind = parsed?.type || (isIncome ? 'income' : 'expense');
  return {
    type: 'entry',
    item: {
      id: uid(),
      kind,
      amount: parsed?.amount || 0,
      category: parsed?.categoryId || (isIncome ? 'salary' : 'food'),
      wallet: transactions(data)[0]?.wallet || 'cash',
      date: day(),
      note: text,
    },
  };
}

export function parseRestoredFinanceData(raw: string): Data {
  return validate(upgradeWallets(JSON.parse(raw)));
}

/** Searchable text of each entry, rebuilt only when wallet names change. */
const searchTexts = new WeakMap<Map<string, string>, WeakMap<Entry, string>>();

export function filterHistoryEntries(
  entries: Entry[],
  walletNames: Map<string, string>,
  options: {
    scope?: string[];
    kind?: 'income' | 'expense';
    month?: string;
    query: string;
  },
): Entry[] {
  const query = options.query.toLowerCase().trim();
  const scope = options.scope && new Set(options.scope);
  const month = options.month?.slice(0, 7);
  let texts = searchTexts.get(walletNames);
  if (!texts) searchTexts.set(walletNames, (texts = new WeakMap()));
  // Cheap checks first; the text is only needed while searching.
  return entries.filter(entry => {
    if (scope && !scope.has(entry.id)) return false;
    if (options.kind && entry.kind !== options.kind) return false;
    if (month && entry.date.slice(0, 7) !== month) return false;
    if (!query) return true;
    let text = texts.get(entry);
    if (text === undefined) {
      text = [
        labels[entry.category],
        entry.note,
        entry.amount,
        money(entry.amount),
        walletNames.get(entry.wallet) || '',
        pretty(entry.date),
      ]
        .join(' ')
        .toLowerCase();
      texts.set(entry, text);
    }
    return text.includes(query);
  });
}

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

/** The first wallets: cash, and online money when there is any. */
export function setupWallets(
  data: Data,
  cash: string,
  online: string,
): Data['wallets'] {
  return [
    ...data.wallets.map(w =>
      w.id === 'cash' ? { ...w, opening: Number(cash) } : w,
    ),
    ...(Number(online)
      ? [
          {
            id: uid(),
            name: 'Tài khoản online',
            type: 'Tiền online',
            opening: Number(online),
            color: walletColors.online,
            note: '',
          },
        ]
      : []),
  ];
}

export function transferBetweenWallets(
  data: Data,
  from: string,
  to: string,
  amount: number,
  note: string,
  date = day(),
): Data {
  if (
    from === to ||
    !data.wallets.some(wallet => wallet.id === from) ||
    !data.wallets.some(wallet => wallet.id === to)
  ) {
    throw new Error('Chọn hai ví khác nhau.');
  }
  const id = uid();
  const next: Data = {
    ...data,
    entries: [
      ...data.entries,
      {
        id: id + '-out',
        wallet: from,
        kind: 'deposit',
        amount,
        date,
        category: 'deposit',
        note: 'Chuyển tiền · ' + note,
      },
      {
        id: id + '-in',
        wallet: to,
        kind: 'withdraw',
        amount,
        date,
        category: 'withdraw',
        note: 'Nhận chuyển tiền · ' + note,
      },
    ],
  };
  return validate(next);
}
/** Repeats that should exist by today and do not yet, oldest first. */
export function dueRecurring(data: Data, today = day()): Entry[] {
  const ids = new Set(data.skippedRepeats);
  for (const entry of data.entries) ids.add(entry.id);
  const templates = data.entries.filter(
    entry => entry.repeat && !entry.repeatSource && !entry.goal,
  );
  const due: Entry[] = [];
  for (const source of templates) {
    const start = new Date(source.date + 'T12:00:00');
    for (let index = 1; index <= 3660; index++) {
      const date = new Date(start);
      if (source.repeat === 'daily' || source.repeat === 'weekly')
        date.setDate(
          start.getDate() + index * (source.repeat === 'weekly' ? 7 : 1),
        );
      else {
        date.setDate(1);
        date.setMonth(
          start.getMonth() + index * (source.repeat === 'yearly' ? 12 : 1),
        );
        const maxDay = new Date(
          date.getFullYear(),
          date.getMonth() + 1,
          0,
        ).getDate();
        date.setDate(Math.min(start.getDate(), maxDay));
      }
      const stamp = day(date);
      if (stamp > today || (source.repeatUntil && stamp > source.repeatUntil))
        break;
      const id = source.id + '-repeat-' + stamp;
      if (!ids.has(id))
        due.push({
          ...source,
          id,
          date: stamp,
          repeat: undefined,
          repeatUntil: undefined,
          repeatSource: source.id,
        });
    }
  }
  return due.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/**
 * Adds due repeats. One that its wallet cannot cover is left out and tried again later.
 * A repeat copies an entry that is already valid, so only its wallet's balance and the
 * overall total can break; checking just those avoids validating everything each time.
 */
export function materializeRecurring(saved: Data, today = day()): Data {
  const data = carryBudgets(saved, today);
  const due = dueRecurring(data, today);
  if (!due.length) return data;
  try {
    validate(data);
  } catch {
    return data;
  }
  const left = new Map(data.wallets.map(w => [w.id, balance(data, w)]));
  const debts = new Set(
    data.wallets.filter(w => w.kind === 'debt').map(w => w.id),
  );
  let total =
    sum(data.entries) +
    data.wallets.reduce((n, w) => n + Math.abs(w.opening), 0);
  const added: Entry[] = [];
  for (const entry of due) {
    const after =
      left.get(entry.wallet)! + (plus(entry) ? entry.amount : -entry.amount);
    const fits = debts.has(entry.wallet) ? after <= 0 : after >= 0;
    if (!fits || !Number.isSafeInteger(total + entry.amount)) continue;
    left.set(entry.wallet, after);
    total += entry.amount;
    added.push(entry);
  }
  return added.length
    ? { ...data, entries: [...data.entries, ...added] }
    : data;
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
/**
 * Saves an entry, new or changed. A new schedule counts from today on once the entry
 * has repeated, or the months already recorded would be recorded again.
 */
export function withEntry(data: Data, entry: Entry, today = day()): Data {
  const old = data.entries.find(e => e.id === entry.id);
  const next = { ...data, entries: upsert(data.entries, entry) };
  if (
    !old ||
    (old.date === entry.date && old.repeat === entry.repeat) ||
    !data.entries.some(e => e.repeatSource === entry.id)
  )
    return next;
  const past = dueRecurring({ ...next, entries: [entry] }, today);
  return past.length ? skipRepeats(next, past) : next;
}
/** Deletes entries. A deleted repeat is remembered, so it does not come back. */
export function withoutEntries(data: Data, ids: string[]): Data {
  const gone = data.entries.filter(e => ids.includes(e.id));
  const next = {
    ...data,
    entries: data.entries.filter(e => !ids.includes(e.id)),
  };
  const repeats = gone.filter(e => e.repeatSource);
  return repeats.length ? skipRepeats(next, repeats) : next;
}
const skipRepeats = (data: Data, list: Entry[]): Data => ({
  ...data,
  skippedRepeats: [
    ...new Set([...(data.skippedRepeats ?? []), ...list.map(e => e.id)]),
  ],
});
