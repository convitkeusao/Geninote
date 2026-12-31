jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
import {
  transferBetweenWallets,
  deriveFinanceData,
} from '../src/utils/financeData';
import { initial, balance, transactions, validate } from '../src/utils';
test('chuyển tiền bảo toàn tổng số dư và không tính thành thu chi', () => {
  const data = {
    ...initial,
    wallets: [
      { ...initial.wallets[0], opening: 100000 },
      { ...initial.wallets[0], id: 'bank', name: 'Online', opening: 0 },
    ],
  };
  const moved = transferBetweenWallets(data, 'cash', 'bank', 30000, '');
  expect(balance(moved, moved.wallets[0])).toBe(70000);
  expect(balance(moved, moved.wallets[1])).toBe(30000);
  expect(transactions(moved)).toEqual([]);
  expect(() =>
    transferBetweenWallets(data, 'cash', 'bank', 100001, ''),
  ).toThrow();
  expect(data.entries).toEqual([]);
  expect(() => transferBetweenWallets(data, 'cash', 'cash', 100, '')).toThrow();
});
describe('ví nợ', () => {
  const cash = { ...initial.wallets[0], opening: 500000 };
  const card = {
    ...cash,
    id: 'card',
    name: 'Thẻ tín dụng',
    opening: -300000,
    kind: 'debt' as const,
  };
  const data = validate({ ...initial, wallets: [cash, card] });
  test('tách tiền đang có và tiền đang nợ', () => {
    expect(deriveFinanceData(data, '2026-12')).toMatchObject({
      available: 500000,
      debt: 300000,
    });
  });
  test('trả nợ giảm khoản nợ, không tính là chi tiêu', () => {
    const paid = transferBetweenWallets(data, 'cash', 'card', 100000, '');
    expect(balance(paid, card)).toBe(-200000);
    expect(balance(paid, cash)).toBe(400000);
    expect(transactions(paid)).toEqual([]);
  });
  test('không trả quá số nợ, nhưng trả hết được', () => {
    expect(() =>
      transferBetweenWallets(data, 'cash', 'card', 300001, ''),
    ).toThrow('vượt quá khoản còn phải trả');
    const cleared = transferBetweenWallets(data, 'cash', 'card', 300000, '');
    expect(balance(cleared, card)).toBe(0);
  });
  test('chi bằng ví nợ và vay thêm làm khoản nợ tăng', () => {
    const spent = validate({
      ...data,
      entries: [
        {
          id: 'x',
          wallet: 'card',
          kind: 'expense',
          amount: 50000,
          date: '2026-12-01',
          category: 'food',
          note: '',
        },
      ],
    });
    expect(balance(spent, card)).toBe(-350000);
    const borrowed = transferBetweenWallets(data, 'card', 'cash', 200000, '');
    expect(balance(borrowed, card)).toBe(-500000);
    expect(balance(borrowed, cash)).toBe(700000);
  });
  test('ví thường không được âm, ví nợ không được dương', () => {
    const wallets = (opening: number, kind?: 'debt') => ({
      ...initial,
      wallets: [cash, { ...card, opening, kind }],
    });
    expect(() => validate(wallets(-1))).toThrow();
    expect(() => validate(wallets(1, 'debt'))).toThrow();
    expect(() =>
      validate({
        ...initial,
        wallets: [{ ...cash, opening: 0, kind: 'debt' as const }],
      }),
    ).toThrow();
  });
});
