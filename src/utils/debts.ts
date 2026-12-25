import { walletColors } from '../theme/colors';
import { asDate, balance, day, plus, uid, upsert } from '.';
import { moved } from './financeData';
import type { Data, DebtPerson, Entry, Wallet } from '.';

export type DebtKind = 'debt' | 'lent';
const looks: Record<DebtKind, { color: string; type: string }> = {
  debt: { color: walletColors.debt, type: 'Mình nợ' },
  lent: { color: walletColors.lent, type: 'Họ nợ mình' },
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
};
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
  const name = draft.name.trim();
  const others = data.wallets.filter(w => w.id !== old?.id);
  const twice = others.some(w => w.kind === draft.kind && same(w.name, name));
  const wallet: Wallet = {
    ...(old ?? { id: uid(), ...looks[draft.kind] }),
    kind: draft.kind,
    name: twice ? name : freeName(others, name),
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
export function debtStart(wallet: Wallet, now = Date.now()) {
  const time = parseInt(wallet.id.slice(0, 8), 36);
  return time > Date.UTC(2020, 0) && time <= now
    ? day(new Date(time))
    : undefined;
}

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
export function dueDebts(people: DebtPerson[], today: string) {
  const tomorrow = asDate(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return people
    .filter(x => x.due && x.due <= day(tomorrow))
    .sort((a, b) => a.due!.localeCompare(b.due!));
}
