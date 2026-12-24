// Reading the entries: balances, totals and order.
import {
  type Wallet,
  type Entry,
  type Goal,
  type Budget,
  type Data,
} from './types';

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2);
export const plus = (e: Entry) => e.kind === 'income' || e.kind === 'withdraw';
export const sum = (list: Entry[]) => list.reduce((a, e) => a + e.amount, 0);
/**
 * By day; within a day the one written down last comes first, as ids begin with the time
 * they were made. Plain comparing is far faster than localeCompare.
 */
export const newestFirst = (list: Entry[]) =>
  [...list].sort((a, b) =>
    a.date !== b.date ? (a.date < b.date ? 1 : -1) : a.id < b.id ? 1 : -1,
  );
/** Finds the name of the wallet at the other end of a transfer, whose two halves end in -in and -out. */
export function transferPartner(d: Data) {
  const names = new Map(d.wallets.map(w => [w.id, w.name]));
  const owners = new Map(d.entries.map(e => [e.id, e.wallet]));
  return ({ id }: Entry) => {
    const other = id.endsWith('-in')
      ? id.slice(0, -3) + '-out'
      : id.replace(/-out$/, '-in');
    return other === id ? undefined : names.get(owners.get(other) ?? '');
  };
}
// V1 stored internal transfers alongside ordinary entries. Preserve the original
// records for older backups, but only expose income and expense to the UI.
export const transactions = (d: Data) =>
  d.entries.filter(e => e.kind === 'income' || e.kind === 'expense');

type Ledger = {
  goals: Goal[];
  /** Net movement of each wallet, including old goal money given back. */
  change: Map<string, number>;
  saved: Map<string, number>;
  /** Spending by month and category, keyed "2026-12food". */
  spent: Map<string, number>;
};
// Lists are never changed in place, so totals stay right for as long as the list lives.
const ledgers = new WeakMap<Entry[], Ledger>();
const add = (map: Map<string, number>, key: string, amount: number) =>
  map.set(key, (map.get(key) ?? 0) + amount);

function ledger(d: Data): Ledger {
  const known = ledgers.get(d.entries);
  if (known && known.goals === d.goals) return known;
  const result: Ledger = {
    goals: d.goals,
    change: new Map(),
    saved: new Map(),
    spent: new Map(),
  };
  const perGoal = new Map<string, Map<string, number>>();
  for (const e of d.entries) {
    add(result.change, e.wallet, plus(e) ? e.amount : -e.amount);
    if (e.kind === 'expense')
      add(result.spent, e.date.slice(0, 7) + e.category, e.amount);
    if (e.goal !== undefined) {
      const amount = e.kind === 'deposit' ? e.amount : -e.amount;
      add(result.saved, e.goal, amount);
      let net = perGoal.get(e.goal);
      if (!net) perGoal.set(e.goal, (net = new Map()));
      add(net, e.wallet, amount);
    }
  }
  // Reconcile withdrawals against deposits from the same wallet first.
  // Return the unwithdrawn amount to its source wallets without writing a
  // second refund when a backup is restored or the app restarts.
  for (const goal of d.goals) {
    let remaining = result.saved.get(goal.id) ?? 0;
    for (const [id, n] of perGoal.get(goal.id) ?? []) {
      const refund = Math.min(Math.max(n, 0), remaining);
      add(result.change, id, refund);
      remaining -= refund;
    }
  }
  ledgers.set(d.entries, result);
  return result;
}
export const balance = (d: Data, w: Wallet) =>
  w.opening + (ledger(d).change.get(w.id) ?? 0);
export const saved = (d: Data, g: Goal) => ledger(d).saved.get(g.id) ?? 0;
export const spent = (d: Data, b: Budget) =>
  ledger(d).spent.get(b.month + b.category) ?? 0;
export function upsert<T extends { id: string }>(list: T[], item: T) {
  return list.some(x => x.id === item.id)
    ? list.map(x => (x.id === item.id ? item : x))
    : [item, ...list];
}
