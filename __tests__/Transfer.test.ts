jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
import {
  transferBetweenWallets,
  materializeRecurring,
  dueRecurring,
  deriveFinanceData,
} from '../src/domain/finance';
import { initial, balance, transactions, validate } from '../src/domain/domain';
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
test('lặp hàng tháng giữ ngày gốc và không tạo trùng sau khi mở lại', () => {
  const data = {
    ...initial,
    wallets: [{ ...initial.wallets[0], opening: 1000 }],
    entries: [
      {
        id: 'rent',
        wallet: 'cash',
        kind: 'expense' as const,
        amount: 10,
        date: '2026-01-31',
        category: 'food',
        note: '',
        repeat: 'monthly' as const,
      },
    ],
  };
  const next = materializeRecurring(data, '2026-03-31');
  expect(next.entries.map(entry => entry.date)).toEqual([
    '2026-01-31',
    '2026-02-28',
    '2026-03-31',
  ]);
  expect(materializeRecurring(next, '2026-03-31').entries).toHaveLength(3);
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
    ).toThrow('vượt quá khoản còn nợ');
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
test('khoản lặp lại bị thiếu tiền được chờ, có tiền thì ghi tiếp', () => {
  const rent = {
    id: 'rent',
    wallet: 'cash',
    kind: 'expense' as const,
    amount: 400,
    date: '2026-01-01',
    category: 'housing',
    note: '',
    repeat: 'monthly' as const,
  };
  const data = {
    ...initial,
    wallets: [{ ...initial.wallets[0], opening: 1000 }],
    entries: [rent],
  };
  const next = materializeRecurring(data, '2026-03-01');
  expect(next.entries).toHaveLength(2);
  expect(dueRecurring(next, '2026-03-01').map(e => e.date)).toEqual([
    '2026-03-01',
  ]);
  const funded = {
    ...next,
    wallets: [{ ...next.wallets[0], opening: 2000 }],
  };
  expect(materializeRecurring(funded, '2026-03-01').entries).toHaveLength(3);
});
