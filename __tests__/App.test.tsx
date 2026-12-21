import {
  initial,
  validate,
  spent,
  Data,
  Entry,
  upsert,
  balance,
  saved,
  transactions,
  day,
  sum,
} from '../src/domain/domain';
import { parseVoiceTransaction } from '../src/domain/parser';
const cash = initial.wallets[0];
const salary: Entry = {
  id: '1',
  amount: 1000000,
  wallet: 'cash',
  date: '2026-12-01',
  kind: 'income',
  note: '',
  category: 'salary',
};
const meal: Entry = {
  ...salary,
  id: '2',
  amount: 50000,
  kind: 'expense',
  category: 'food',
};
const data: Data = { ...initial, entries: [salary, meal] };
const budget = { id: '4', limit: 100000, month: '2026-12', category: 'food' };
const goal = { id: '5', name: 'Học phí', date: '', target: 400000 };
const deposit: Entry = {
  ...meal,
  id: '3',
  kind: 'deposit',
  category: 'deposit',
  goal: goal.id,
};
const plan = { ...data, goals: [goal], entries: [...data.entries, deposit] };
test('số dư và sửa giao dịch', () => {
  expect(balance(validate(data), cash)).toBe(950000);
  expect(
    balance(
      validate({
        ...data,
        entries: upsert(data.entries, { ...meal, amount: 25000 }),
      }),
      cash,
    ),
  ).toBe(975000);
  expect(() => validate({ ...data, entries: [meal] })).toThrow('không đủ');
});
test('đổi ví và xóa giao dịch không tạo số dư âm', () => {
  const bank = { ...cash, id: 'bank', name: 'Bank', opening: 60000 };
  const next = validate({
    ...data,
    wallets: [cash, bank],
    entries: [salary, { ...meal, wallet: 'bank' }],
  });
  expect(balance(next, bank)).toBe(10000);
  expect(balance(next, cash)).toBe(1000000);
  expect(() => validate({ ...next, wallets: [cash] })).toThrow();
});
test('ngân sách theo tháng và danh mục', () => {
  expect(spent(plan, budget)).toBe(50000);
  expect(spent(plan, { ...budget, month: '2027-01' })).toBe(0);
  expect(() =>
    validate({ ...data, budgets: [budget, { ...budget, id: '6' }] }),
  ).toThrow('đã có');
});
test('đọc dữ liệu cũ không cộng tiền hai lần', () => {
  expect(saved(validate(plan), goal)).toBe(50000);
  expect(balance(plan, cash)).toBe(950000);
  const withdraw: Entry = {
    ...deposit,
    id: '6',
    kind: 'withdraw',
    category: 'withdraw',
    amount: 20000,
  };
  const next = validate({ ...plan, entries: [...plan.entries, withdraw] });
  expect(saved(next, goal)).toBe(30000);
  expect(balance(next, cash)).toBe(950000);
  const closed = validate(JSON.parse(JSON.stringify(next)));
  expect(transactions(closed)).toEqual(data.entries);
  expect(balance(closed, cash)).toBe(950000);
  expect(sum(closed.entries.filter(e => e.kind === 'expense'))).toBe(50000);
  expect(() =>
    validate({
      ...plan,
      entries: [...plan.entries, { ...withdraw, amount: 60000 }],
    }),
  ).toThrow('rút nhiều hơn');
});
test('từ chối tệp hỏng', () => {
  expect(validate(JSON.parse(JSON.stringify(plan)))).toEqual(plan);
  expect(() =>
    validate({ ...data, entries: [{ ...salary, date: '2026-02-30' }] }),
  ).toThrow();
  expect(() => validate({ ...data, entries: [salary, salary] })).toThrow();
  expect(() =>
    validate({ ...data, entries: [{ ...salary, amount: -1 }] }),
  ).toThrow();
  expect(day(new Date(2026, 0, 1))).toBe('2026-01-01');
});
test('viết nhanh và nhận giọng nói', () => {
  expect(parseVoiceTransaction('ăn sáng 35k')).toMatchObject({
    amount: 35000,
    categoryId: 'food',
    type: 'expense',
  });
  expect(parseVoiceTransaction('nhận lương 8 triệu')).toMatchObject({
    amount: 8000000,
    categoryId: 'salary',
    type: 'income',
  });
  expect(parseVoiceTransaction('mua đồ')).toBeNull();
});
test('bảo toàn số dư khi đã rút sang ví khác và khi đã đóng mục tiêu', () => {
  const bank = { ...cash, id: 'bank', name: 'Bank' };
  const transfer: Entry = {
    ...deposit,
    id: '10',
    kind: 'withdraw',
    category: 'withdraw',
    wallet: 'bank',
    amount: 20000,
  };
  const old = validate({
    ...plan,
    wallets: [cash, bank],
    entries: [transfer, ...plan.entries],
  });
  expect(balance(old, cash)).toBe(930000);
  expect(balance(old, bank)).toBe(20000);
  const closed = validate({
    ...data,
    entries: [
      ...data.entries,
      { ...deposit, goal: undefined },
      { ...transfer, goal: undefined, wallet: 'cash', amount: deposit.amount },
    ],
  });
  expect(balance(closed, cash)).toBe(950000);
  expect(transactions(closed)).toEqual(data.entries);
});
