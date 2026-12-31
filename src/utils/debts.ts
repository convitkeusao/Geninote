import { walletColors } from '../theme/colors';
import { day, plus, uid, upsert } from '.';
import { moved } from './financeData';
import type { Data, Entry, Wallet } from '.';

export type DebtKind = 'debt' | 'lent';
const looks: Record<DebtKind, { color: string; type: string }> = {
  debt: { color: walletColors.debt, type: 'Khoản vay' },
  lent: { color: walletColors.lent, type: 'Khoản cho vay' },
};

const same = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();
function freeName(wallets: Wallet[], name: string) {
  let free = name;
  for (let n = 2; wallets.some(w => same(w.name, free)); n++)
    free = name + ' (' + n + ')';
  return free;
}
export type DebtDraft = {
  kind: DebtKind;
  name: string;
  amount: string;
  account: string;
  due: string;
  note: string;
  months: number;
  monthly: string;
};
export const interestOf = ({ amount, months, monthly }: DebtDraft) =>
  months > 1 && monthly
    ? Math.max(0, Number(monthly) * months - Number(amount))
    : 0;
const startId = (wallet: Wallet) => wallet.id + '-start';
export const isStart = (e: Entry, wallet: Wallet) =>
  e.id.startsWith(startId(wallet));
export function debtStarts(data: Data, wallet: Wallet) {
  const both = data.entries.filter(e => isStart(e, wallet));
  return {
    own: both.find(e => e.wallet === wallet.id),
    other: both.find(e => e.wallet !== wallet.id),
  };
}
export const withoutWallet = (data: Data, id: string): Data => ({
  ...data,
  wallets: data.wallets.filter(w => w.id !== id),
  entries: data.entries.filter(
    e => !data.wallets.some(w => w.id === id && isStart(e, w)),
  ),
});
export function saveDebt(data: Data, draft: DebtDraft, old?: Wallet): Data {
  const amount = Number(draft.amount);
  const interest = interestOf(draft);
  const first = (draft.account ? 0 : amount) + interest;
  const name = draft.name.trim();
  const others = data.wallets.filter(w => w.id !== old?.id);
  const twice = others.some(w => w.kind === draft.kind && same(w.name, name));
  const wallet: Wallet = {
    ...(old ?? { id: uid(), ...looks[draft.kind] }),
    kind: draft.kind,
    name: twice ? name : freeName(others, name),
    opening: first && draft.kind === 'debt' ? -first : first,
    note: draft.note.trim(),
    due: draft.due || undefined,
    months: draft.months > 1 ? draft.months : undefined,
    interest: interest || undefined,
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
    wallets: old ? upsert(data.wallets, wallet) : [...data.wallets, wallet],
  };
}
export function debtProgress(data: Data, wallet: Wallet) {
  let total = Math.abs(wallet.opening);
  let paid = 0;
  for (const e of data.entries) {
    if (e.wallet !== wallet.id) continue;
    if (plus(e) === (wallet.kind === 'lent')) total += e.amount;
    else paid += e.amount;
  }
  return { paid, total };
}
export function addMonths(date: string, count: number) {
  const [year, month, at] = date.split('-').map(Number);
  const last = new Date(year, month + count, 0, 12).getDate();
  return day(new Date(year, month - 1 + count, Math.min(at, last), 12));
}
export type Term = {
  number: number;
  date?: string;
  amount: number;
  paid: number;
};
export function debtTerms(data: Data, wallet: Wallet): Term[] {
  const { paid, total } = debtProgress(data, wallet);
  const count = wallet.months ?? 1;
  const each = Math.ceil(total / count);
  return Array.from({ length: count }, (_, i) => {
    const before = Math.min(total, each * i);
    const amount = Math.min(total, each * (i + 1)) - before;
    return {
      number: i + 1,
      date: wallet.due && addMonths(wallet.due, i),
      amount,
      paid: Math.min(Math.max(paid - before, 0), amount),
    };
  });
}
export type DebtDue = {
  id: string;
  name: string;
  lent: boolean;
  date: string;
  amount: number;
};
export function debtDues(data: Data): DebtDue[] {
  const list: DebtDue[] = [];
  for (const w of data.wallets) {
    if ((w.kind !== 'debt' && w.kind !== 'lent') || !w.due) continue;
    for (const { date, amount, paid } of debtTerms(data, w))
      if (date && paid < amount)
        list.push({
          id: w.id,
          name: w.name,
          lent: w.kind === 'lent',
          date,
          amount: amount - paid,
        });
  }
  return list;
}
export function nextDue(data: Data, wallet: Wallet) {
  if (!wallet.months) return wallet.due;
  const terms = debtTerms(data, wallet);
  return (terms.find(x => x.paid < x.amount) ?? terms[terms.length - 1]).date;
}
export function dueAmount(data: Data, wallet: Wallet, today = day()) {
  const open = debtTerms(data, wallet).filter(x => x.paid < x.amount);
  return open
    .filter((x, i) => !i || (!!x.date && x.date <= today))
    .reduce((n, x) => n + x.amount - x.paid, 0);
}
export function debtStart(wallet: Wallet, now = Date.now()) {
  const time = parseInt(wallet.id.slice(0, 8), 36);
  return time > Date.UTC(2020, 0) && time <= now
    ? day(new Date(time))
    : undefined;
}

export const NOTICE_DAYS = 3;
