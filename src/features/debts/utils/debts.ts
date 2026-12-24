import { walletColors } from '../../../theme/colors';
import {
  asDate,
  balance,
  day,
  plus,
  uid,
  upsert,
} from '../../../domain/domain';
import { moved } from '../../../domain/finance';
import type { Data, DebtPerson, Entry, Wallet } from '../../../domain/domain';

// The debt book itself: a debt is a wallet of kind "debt" or "lent".

export type DebtKind = 'debt' | 'lent';
const looks: Record<DebtKind, { color: string; type: string }> = {
  debt: { color: walletColors.debt, type: 'Mình nợ' },
  lent: { color: walletColors.lent, type: 'Họ nợ mình' },
};

const same = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();
/** Wallet names are unique, and the same person can be on both sides of the book. */
function freeName(wallets: Wallet[], name: string) {
  let free = name;
  for (let n = 2; wallets.some(w => same(w.name, free)); n++)
    free = name + ' (' + n + ')';
  return free;
}
/** A debt as it is typed in; the amount is digits only. */
export type DebtDraft = {
  kind: DebtKind;
  name: string;
  amount: string;
  /** The account the money left or came into. Empty: it is not counted there, as with an old debt. */
  account: string;
  /** Empty when there is no due date. */
  due: string;
  note: string;
};
/** The money a debt began with, when it was taken from or put into an account. */
const startId = (wallet: Wallet) => wallet.id + '-start';
export const isStart = (e: Entry, wallet: Wallet) =>
  e.id.startsWith(startId(wallet));
/** The half of it on the debt's side, and the one on the account's. */
export function debtStarts(data: Data, wallet: Wallet) {
  const both = data.entries.filter(e => isStart(e, wallet));
  return {
    own: both.find(e => e.wallet === wallet.id),
    other: both.find(e => e.wallet !== wallet.id),
  };
}
/** Takes a debt or goal out of the book, and what it began with. */
export const withoutWallet = (data: Data, id: string): Data => ({
  ...data,
  wallets: data.wallets.filter(w => w.id !== id),
  entries: data.entries.filter(
    e => !data.wallets.some(w => w.id === id && isStart(e, w)),
  ),
});
/** Puts a typed-in debt into the book, new or in place of "old". */
export function saveDebt(data: Data, draft: DebtDraft, old?: Wallet): Data {
  const amount = Number(draft.amount);
  const name = draft.name.trim();
  const others = data.wallets.filter(w => w.id !== old?.id);
  // The same person twice on one side is a mistake, which validate() reports.
  const twice = others.some(w => w.kind === draft.kind && same(w.name, name));
  const wallet: Wallet = {
    ...(old ?? { id: uid(), ...looks[draft.kind] }),
    kind: draft.kind,
    name: twice ? name : freeName(others, name),
    // Money from an account is an entry on both sides, so the totals stay right.
    opening: draft.account ? 0 : draft.kind === 'debt' ? -amount : amount,
    note: draft.note.trim(),
    due: draft.due || undefined,
  };
  const date = old && debtStarts(data, old).own?.date;
  const ends: [string, string] =
    draft.kind === 'debt'
      ? [wallet.id, draft.account]
      : [draft.account, wallet.id];
  return {
    ...data,
    entries: [
      ...data.entries.filter(e => !isStart(e, wallet)),
      ...(draft.account
        ? moved(
            startId(wallet),
            ...ends,
            amount,
            date ?? (old && debtStart(old)) ?? day(),
          )
        : []),
    ],
    // New ones go last, so the cash wallet stays first.
    wallets: old ? upsert(data.wallets, wallet) : [...data.wallets, wallet],
  };
}
/** All that was ever owed, and how much of it came back. */
export function debtProgress(data: Data, wallet: Wallet) {
  let total = Math.abs(wallet.opening);
  let paid = 0;
  for (const e of data.entries) {
    if (e.wallet !== wallet.id) continue;
    // Money into a loan makes it bigger; into a debt it pays it back.
    if (plus(e) === (wallet.kind === 'lent')) total += e.amount;
    else paid += e.amount;
  }
  return { paid, total };
}
/** The day a debt was written down: ids begin with the time they were made. */
export function debtStart(wallet: Wallet, now = Date.now()) {
  const time = parseInt(wallet.id.slice(0, 8), 36);
  return time > Date.UTC(2020, 0) && time <= now
    ? day(new Date(time))
    : undefined;
}

/** Unpaid debts, both ways. */
export const debtPeople = (data: Data): DebtPerson[] =>
  data.wallets.flatMap(w =>
    (w.kind === 'lent' || w.kind === 'debt') && balance(data, w) !== 0
      ? [
          {
            id: w.id,
            name: w.name,
            kind: w.kind,
            amount: Math.abs(balance(data, w)),
            due: w.due,
          },
        ]
      : [],
  );
/** Those to remind of on Tổng quan: overdue, or due by tomorrow. */
export function dueDebts(people: DebtPerson[], today: string) {
  const tomorrow = asDate(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return people
    .filter(x => x.due && x.due <= day(tomorrow))
    .sort((a, b) => a.due!.localeCompare(b.due!));
}
