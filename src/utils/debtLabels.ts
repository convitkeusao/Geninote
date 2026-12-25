import { Data, Wallet, balance, dueText, pretty } from '.';
import { tones } from '../theme/colors';
import type { DebtKind } from './debts';

export const debtSides: [DebtKind, string][] = [
  ['lent', 'Họ nợ mình'],
  ['debt', 'Mình nợ'],
];
export const debtTone = { lent: tones.green, debt: tones.lavender };
export const owed = (data: Data, w: Wallet) => Math.abs(balance(data, w));
export const dueLine = (w: Wallet, today: string, year = false) =>
  w.due
    ? pretty(year ? w.due : w.due.slice(5)) +
      ' · ' +
      dueText(w.due, today).toLowerCase()
    : '';
export const isLate = (data: Data, w: Wallet, today: string) =>
  !!w.due && w.due < today && !!owed(data, w);
