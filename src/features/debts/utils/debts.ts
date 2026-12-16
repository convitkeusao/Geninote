import { walletColors } from '../../../theme/colors';
import {
  asDate,
  balance,
  day,
  plus,
  uid,
  upsert,
  validate,
} from '../../../domain/domain';
import type { Data, DebtPerson, Wallet } from '../../../domain/domain';

// The debt book itself: a debt is a wallet of kind "debt" or "lent".

export type DebtKind = 'debt' | 'lent';
/** A debt read from a paper note, ready to go into the book. */
type ReviewedNote = {
  kind: DebtKind;
  name: string;
  amount: number;
  note: string;
  due?: string;
  repay?: boolean;
};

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
/** Adds reviewed notes. A person already in the book gets the amount added on top. */
export function addDebtNotes(data: Data, notes: ReviewedNote[]): Data {
  const wallets: Wallet[] = [...data.wallets];
  for (const note of notes) {
    const owed = note.kind === 'debt' ? -note.amount : note.amount;
    // Paying back lowers what is owed instead of adding to it.
    const amount = note.repay ? -owed : owed;
    const name = note.name.trim();
    const i = wallets.findIndex(
      w => w.kind === note.kind && same(w.name, name),
    );
    if (note.repay && i < 0)
      throw new Error(
        'Chưa có ' + name + ' trong sổ nợ, nên chưa trừ được khoản trả này.',
      );
    if (i >= 0) {
      const old = wallets[i];
      if (note.repay && note.amount > Math.abs(old.opening))
        throw new Error(
          'Khoản trả của ' + name + ' lớn hơn số nợ đã ghi trong sổ.',
        );
      wallets[i] = {
        ...old,
        opening: old.opening + amount,
        note: [old.note, note.note].filter(Boolean).join('; ').slice(0, 160),
        ...(old.due || !note.due ? {} : { due: note.due }),
      };
      continue;
    }
    wallets.push({
      id: uid(),
      name: freeName(wallets, name),
      kind: note.kind,
      opening: amount,
      note: note.note,
      ...looks[note.kind],
      ...(note.due ? { due: note.due } : {}),
    });
  }
  return validate({ ...data, wallets });
}

/** A debt as it is typed in; the amount is digits only. */
export type DebtDraft = {
  kind: DebtKind;
  name: string;
  amount: string;
  /** Empty when there is no due date. */
  due: string;
  note: string;
  remind: boolean;
};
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
    opening: draft.kind === 'debt' ? -amount : amount,
    note: draft.note.trim(),
    due: draft.due || undefined,
  };
  return setReminder(
    {
      ...data,
      // New ones go last, so the cash wallet stays first.
      wallets: old ? upsert(data.wallets, wallet) : [...data.wallets, wallet],
    },
    wallet.id,
    draft.remind,
  );
}
export function setReminder(data: Data, id: string, on: boolean): Data {
  const others = data.silent?.filter(x => x !== id) ?? [];
  return { ...data, silent: on ? others : [...others, id] };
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

export type DueReminder = { text: string; time: number };
/** Notices at 8:00 on the day before and on the due date, for unpaid debts only. */
export function debtReminders(data: Data, now = Date.now()): DueReminder[] {
  const list: DueReminder[] = [];
  if (data.dueNotices === false) return list;
  for (const wallet of data.wallets) {
    if (wallet.kind !== 'debt' && wallet.kind !== 'lent') continue;
    if (!wallet.due || !balance(data, wallet)) continue;
    if (data.silent?.includes(wallet.id)) continue;
    const what =
      wallet.kind === 'debt'
        ? 'đến hạn trả nợ: ' + wallet.name
        : 'đến hẹn ' + wallet.name + ' trả tiền cho bạn';
    for (const [word, before] of [
      ['Ngày mai ', 1],
      ['Hôm nay ', 0],
    ] as const) {
      const at = asDate(wallet.due);
      at.setDate(at.getDate() - before);
      at.setHours(8, 0, 0, 0);
      if (at.getTime() > now)
        list.push({ text: word + what, time: at.getTime() });
    }
  }
  return list.sort((a, b) => a.time - b.time).slice(0, 60);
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
/** Those worth a notice: overdue, or due by tomorrow. */
export function dueDebts(data: Data, people: DebtPerson[], today: string) {
  if (data.dueNotices === false) return [];
  const tomorrow = asDate(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return people
    .filter(
      x => x.due && x.due <= day(tomorrow) && !data.silent?.includes(x.id),
    )
    .sort((a, b) => a.due!.localeCompare(b.due!));
}
