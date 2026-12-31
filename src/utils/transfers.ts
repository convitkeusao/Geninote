import { type Wallet, type Entry, type Data } from './types';
import { day } from './format';
import { uid } from './balances';
import { validate } from './validators';

export const moveName = (from: Wallet, to: Wallet, first = false) =>
  first && from.kind === 'debt'
    ? 'Đi vay'
    : first && to.kind === 'lent'
    ? 'Cho vay'
    : to.kind === 'debt'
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
