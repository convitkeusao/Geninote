import { balance, Entry, initial, validate } from '../src/domain/domain';
import {
  createEntryDraft,
  materializeRecurring,
  withEntry,
  withoutEntries,
} from '../src/domain/finance';
import { parseVoiceAmount } from '../src/domain/parser';
import { newDebt, saveDebt } from '../src/features/debts';
import { addDebtNotes } from '../src/features/debts/utils/debts';

const rent: Entry = {
  id: 'rent',
  wallet: 'cash',
  kind: 'expense',
  amount: 100,
  date: '2026-01-01',
  category: 'housing',
  note: '',
  repeat: 'monthly',
};
const start = {
  ...initial,
  ready: true,
  wallets: [{ ...initial.wallets[0], opening: 10_000 }],
  entries: [rent],
};
const dates = (list: Entry[]) => list.map(e => e.date).sort();

test('xóa một lần lặp lại thì lần đó không tự quay về', () => {
  const now = materializeRecurring(start, '2026-03-10');
  expect(dates(now.entries)).toEqual([
    '2026-01-01',
    '2026-02-01',
    '2026-03-01',
  ]);
  const less = withoutEntries(now, ['rent-repeat-2026-02-01']);
  const again = validate(materializeRecurring(less, '2026-04-10'));
  expect(dates(again.entries)).toEqual([
    '2026-01-01',
    '2026-03-01',
    '2026-04-01',
  ]);
});

test('đổi ngày của khoản gốc không ghi lại các tháng đã ghi', () => {
  const now = materializeRecurring(start, '2026-03-10');
  const moved = withEntry(now, { ...rent, date: '2026-01-05' }, '2026-03-10');
  expect(materializeRecurring(moved, '2026-03-10').entries).toHaveLength(3);
  expect(
    dates(materializeRecurring(moved, '2026-04-10').entries).slice(-1),
  ).toEqual(['2026-04-05']);
});

test('khoản gốc chưa lặp lần nào thì đổi ngày vẫn ghi bù đủ', () => {
  const moved = withEntry(
    { ...start, entries: [{ ...rent, date: '2026-03-10' }] },
    rent,
    '2026-03-10',
  );
  expect(materializeRecurring(moved, '2026-03-10').entries).toHaveLength(3);
});

test('một người vừa nợ mình vừa cho mình vay', () => {
  const nam = { name: 'Nam', amount: '200', remind: true };
  const lent = saveDebt(start, { ...newDebt('lent'), ...nam });
  const both = validate(saveDebt(lent, { ...newDebt('debt'), ...nam }));
  expect(both.wallets.map(w => w.name).slice(1)).toEqual(['Nam', 'Nam (2)']);
  // Same person, same side: still one line in the book.
  expect(() =>
    validate(saveDebt(lent, { ...newDebt('lent'), ...nam })),
  ).toThrow('Tên này đã tồn tại');
  // Saving it again unchanged keeps its name.
  const second = both.wallets[2];
  const same = saveDebt(
    both,
    { ...newDebt('debt'), ...nam, name: second.name },
    second,
  );
  expect(same.wallets[2].name).toBe('Nam (2)');
});

test('trả nhiều hơn số nợ trong sổ thì nói rõ lý do', () => {
  const nam = { kind: 'lent' as const, name: 'Nam', note: '' };
  const data = addDebtNotes(start, [{ ...nam, amount: 200 }]);
  expect(() =>
    addDebtNotes(data, [{ ...nam, amount: 300, repay: true }]),
  ).toThrow('Nam');
  const paid = addDebtNotes(data, [{ ...nam, amount: 200, repay: true }]);
  expect(balance(paid, paid.wallets[1])).toBe(0);
});

test('đọc số tiền theo tỷ', () => {
  expect(parseVoiceAmount('mua đất 1 tỷ 200 triệu')).toBe(1_200_000_000);
  expect(parseVoiceAmount('1 tỉ')).toBe(1_000_000_000);
  expect(parseVoiceAmount('mua nhà 2 tỷ rưỡi')).toBe(2_500_000_000);
  expect(parseVoiceAmount('2 tỷ 3')).toBe(2_300_000_000);
  expect(parseVoiceAmount('1,5 tỷ')).toBe(1_500_000_000);
  expect(createEntryDraft(start, false, 'ăn sáng 35k')?.item.amount).toBe(
    35_000,
  );
});
