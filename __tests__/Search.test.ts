import {
  type Data,
  type Entry,
  initial,
  newestFirst,
} from '../src/domain/domain';
import {
  deriveFinanceData,
  filterHistoryEntries,
  transferBetweenWallets,
  withEntry,
} from '../src/domain/finance';

const entry = (id: string, note: string, date = '2026-12-20'): Entry => ({
  id,
  wallet: 'cash',
  kind: 'expense',
  amount: 50000,
  date,
  category: 'food',
  note,
});
const find = (list: Entry[], query: string) =>
  filterHistoryEntries(list, { query }).map(e => e.id);

test('gõ không dấu vẫn tìm ra, gõ có dấu thì tìm đúng dấu', () => {
  const list = [entry('a', 'Phở bò'), entry('b', 'Pho mát'), entry('c', 'Đổ')];
  expect(find(list, 'pho')).toEqual(['a', 'b']);
  expect(find(list, ' PHỞ ')).toEqual(['a']);
  expect(find(list, 'do')).toEqual(['c']);
  expect(find(list, 'an uong')).toHaveLength(3);
  // The account is not searched: "tien" would find all that was paid in cash.
  expect(find(list, 'tien mat')).toEqual([]);
  expect(find(list, '50.000')).toHaveLength(3);
  expect(find(list, 'bún')).toEqual([]);
});

test('dấu gõ rời từng phần vẫn là cùng một chữ', () => {
  const list = [entry('a', 'Phở bò'.normalize('NFD'))];
  expect(find(list, 'phở')).toEqual(['a']);
  expect(find([entry('a', 'Phở bò')], 'phở'.normalize('NFD'))).toEqual(['a']);
});

test('cùng một ngày, khoản ghi sau luôn đứng trước, kể cả chuyển tiền', () => {
  jest.useFakeTimers();
  const bank = { ...initial.wallets[0], id: 'bank', name: 'Bank' };
  let d: Data = {
    ...initial,
    wallets: [{ ...initial.wallets[0], opening: 1_000_000 }, bank],
  };
  const at = (minute: number) => {
    jest.setSystemTime(new Date(2026, 11, 20, 9, minute));
    return Date.now().toString(36);
  };
  const first = at(1) + 'a';
  d = withEntry(d, entry(first, 'Một'));
  at(2);
  d = transferBetweenWallets(d, 'cash', 'bank', 1000, '', '2026-12-20');
  const third = at(3) + 'a';
  d = withEntry(d, entry(third, 'Ba'));
  const cash = newestFirst(d.entries.filter(e => e.wallet === 'cash'));
  expect(cash.map(e => e.id)).toEqual([
    third,
    expect.stringMatching(/-out$/),
    first,
  ]);
  expect(deriveFinanceData(d, '2026-12').entries.map(e => e.id)).toEqual([
    third,
    first,
  ]);
  jest.useRealTimers();
});
