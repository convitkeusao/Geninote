import { Data, Wallet, balance, dueText, shortDate } from '.';
import { tones } from '../theme/colors';
import { type DebtKind, nextDue } from './debts';

export const debtSides: [DebtKind, string][] = [
  ['lent', 'Cho vay'],
  ['debt', 'Đi vay'],
];
export const debtTone = { lent: tones.green, debt: tones.lavender };
export const owed = (data: Data, w: Wallet) => Math.abs(balance(data, w));
export function dueLine(data: Data, w: Wallet, today: string) {
  const due = nextDue(data, w);
  return due
    ? shortDate(due, today) + ' · ' + dueText(due, today).toLowerCase()
    : '';
}
export const isLate = (data: Data, w: Wallet, today: string) =>
  !!owed(data, w) && (nextDue(data, w) ?? today) < today;
