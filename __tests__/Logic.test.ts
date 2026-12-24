import { Entry, initial, validate } from '../src/domain/domain';
import { withEntry, withoutEntries } from '../src/domain/finance';
import { newDebt, saveDebt } from '../src/features/debts';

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
test('khoản từng lặp lại: sửa, xóa như khoản thường, các lần đã ghi còn nguyên', () => {
  const copy: Entry = {
    ...rent,
    id: 'rent-repeat-2026-02-01',
    date: '2026-02-01',
    repeat: undefined,
    repeatSource: 'rent',
  };
  const two = validate({ ...start, entries: [rent, copy] });
  const moved = withEntry(two, { ...rent, date: '2026-01-05' });
  expect(moved.entries).toEqual([{ ...rent, date: '2026-01-05' }, copy]);
  const less = validate(withoutEntries(two, ['rent']));
  expect(less.entries).toEqual([copy]);
});

test('một người vừa nợ mình vừa cho mình vay', () => {
  const nam = { name: 'Nam', amount: '200' };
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

test('cài đặt thông báo cũ trong dữ liệu và bản sao lưu vẫn đọc được', () => {
  const old = { reminderTimes: ['06:30'], monthly: true, dueNotices: false };
  expect(validate({ ...initial, ...old, silent: ['x'] })).toMatchObject(old);
  expect(() => validate({ ...initial, reminderTimes: ['24:00'] })).toThrow();
});
