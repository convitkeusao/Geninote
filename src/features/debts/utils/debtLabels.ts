import { Wallet, shortMoney } from '../../../domain/domain';
import { DebtKind } from './debts';

export const debtSides: [DebtKind, string][] = [
  ['lent', 'Họ nợ mình'],
  ['debt', 'Mình nợ'],
];
export const isLate = (w: Wallet, today: string) => !!w.due && w.due < today;
/** Money that comes back is primary, as income is. */
export const toneOf = (w: Wallet) =>
  w.kind === 'lent' ? 'primary' : 'secondary';
export const short = (n: number) => shortMoney(n).replace(' ', '');
