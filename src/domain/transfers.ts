// Money moved between accounts, debts and goals.
import { type Wallet, type Entry, type Data } from './types';
import { day } from './format';
import { uid } from './ledger';
import { validate } from './validate';

/** What moving money from one to the other is to the user. */
export const moveName = (from: Wallet, to: Wallet) =>
  to.kind === 'debt'
    ? 'Trả nợ'
    : from.kind === 'lent'
    ? 'Thu nợ'
    : to.kind === 'goal'
    ? 'Để dành'
    : from.kind === 'goal'
    ? 'Rút ra'
    : from.kind === 'debt'
    ? 'Vay thêm'
    : to.kind === 'lent'
    ? 'Cho vay thêm'
    : 'Chuyển tiền';

/** The two halves of money moved from one to the other. */
export const moved = (
  id: string,
  from: string,
  to: string,
  amount: number,
  date: string,
  note = '',
): [out: Entry, into: Entry] => [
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
];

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
    throw new Error('Chọn hai tài khoản khác nhau.');
  }
  return validate({
    ...data,
    entries: [...data.entries, ...moved(uid(), from, to, amount, date, note)],
  });
}
