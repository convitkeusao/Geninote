import { parseDebtNotes } from '../src/features/debts/utils/debtNotes';
import { addDebtNotes, debtReminders } from '../src/features/debts/utils/debts';
import { balance, initial, validate } from '../src/domain/domain';
import { parseVoiceTransaction } from '../src/domain/parser';

const today = '2026-12-19';
const one = (line: string, fallback: 'debt' | 'lent' = 'lent') =>
  parseDebtNotes(line, fallback, today).notes[0];

test.each([
  ['Nam nợ 200k', 'lent', 'Nam', 200000],
  ['nợ Nam 200k', 'debt', 'Nam', 200000],
  ['Mượn chị Hoa 1tr5', 'debt', 'Chị Hoa', 1500000],
  ['Cho Tuấn vay 2 triệu', 'lent', 'Tuấn', 2000000],
  ['Lan cho mình vay 500k', 'debt', 'Lan', 500000],
  ['Bình mượn mình hai trăm nghìn', 'lent', 'Bình', 200000],
])('hiểu đúng chiều nợ: %s', (line, kind, name, amount) => {
  expect(one(line)).toMatchObject({ kind, name, amount, sure: true });
});

test('dòng không ghi chiều thì theo tiêu đề, rồi mới theo lựa chọn', () => {
  expect(one('Tuấn 300k', 'debt').kind).toBe('debt');
  const { notes } = parseDebtNotes(
    'Người ta nợ mình:\n1. Hà 50k\n- Minh 1 triệu 200\nMình nợ:\n• Quán cơm 120.000',
    'debt',
    today,
  );
  expect(notes.map(n => [n.kind, n.name, n.amount])).toEqual([
    ['lent', 'Hà', 50000],
    ['lent', 'Minh', 1200000],
    ['debt', 'Quán cơm', 120000],
  ]);
});

test('tách hạn trả, ngày ghi và lý do', () => {
  expect(one('Nam nợ 200k tiền cơm 5/12, hẹn 20/12')).toMatchObject({
    name: 'Nam',
    amount: 200000,
    due: '2026-12-20',
    note: 'tiền cơm · 05/12/2026',
  });
  expect(one('Nam nợ 200k hạn 10/1').due).toBe('2027-01-10');
});

test('đánh dấu chỗ đoán và khoản đã trả, báo dòng không hiểu', () => {
  expect(one('Nam 200')).toMatchObject({ amount: 200000, sure: false });
  expect(one('Nam nợ 200k đã trả')).toMatchObject({ name: 'Nam', paid: true });
  expect(parseDebtNotes('mua rau', 'lent', today)).toEqual({
    notes: [],
    skipped: ['mua rau'],
  });
});

// Lines as people really write them in a debt notebook.
test.each([
  [
    'Khánh nợ 200k, Vy nợ 100k',
    [
      ['lent', 'Khánh', 200000],
      ['lent', 'Vy', 100000],
    ],
  ],
  ['Huy nợ 1tr, đã trả 400k', [['lent', 'Huy', 600000]]],
  ['Minh 500k + 200k', [['lent', 'Minh', 700000]]],
  ['Tú nợ 50k x 3', [['lent', 'Tú', 150000]]],
  ['Quân nợ 2 củ', [['lent', 'Quân', 2000000]]],
  ['Quân nợ 5 lít', [['lent', 'Quân', 500000]]],
  ['Cô Ba bán chịu 3 gói mì 30k', [['debt', 'Cô Ba', 30000]]],
  ['Mình nợ cô Ba 50k', [['debt', 'Cô Ba', 50000]]],
  ['Nợ Đức 100 nghìn ăn trưa', [['debt', 'Đức', 100000]]],
  ['Phương mượn 200k hẹn thứ 6', [['lent', 'Phương', 200000]]],
  ['Phương 200k sdt 0912345678', [['lent', 'Phương', 200000]]],
  ['Linh nợ ba trăm', [['lent', 'Linh', 300000]]],
  ['TUẤN NỢ 200K', [['lent', 'Tuấn', 200000]]],
  ['Tuan no 200k', [['lent', 'Tuan', 200000]]],
  ['Long nợ 1,5tr', [['lent', 'Long', 1500000]]],
  ['Thảo nợ 2,000,000', [['lent', 'Thảo', 2000000]]],
  ['Tổng: 1.500.000', []],
  ['Sổ nợ tháng 12', []],
] as const)('đọc đúng dòng ghi tay: %s', (line, expected) => {
  const { notes } = parseDebtNotes(line, 'lent', today);
  expect(notes.map(n => [n.kind, n.name, n.amount])).toEqual(expected);
});

test('đoán thì đánh dấu xem lại, trả bớt và quá hạn được nhận ra', () => {
  // No word says who owes whom, so the side is a guess.
  expect(one('Chị Hoa: 500k').sure).toBe(false);
  expect(one('Nam nợ 200k').sure).toBe(true);
  expect(one('Hà trả 300k')).toMatchObject({ kind: 'lent', repay: true });
  expect(one('Mình trả Lan 300k')).toMatchObject({ kind: 'debt', repay: true });
  expect(one('Phải trả Lan 300k')).toMatchObject({
    kind: 'debt',
    repay: false,
  });
  // A due date a few days back is overdue, not next year.
  expect(one('Phương mượn 200k hẹn 15/12').due).toBe('2026-12-15');
  expect(one('Huy nợ 1tr, đã trả 1tr').paid).toBe(true);
});

test('trả bớt trừ vào người đã có trong sổ, người lạ thì báo lỗi', () => {
  const book = addDebtNotes(initial, [
    { kind: 'lent', name: 'Hà', amount: 500000, note: '' },
  ]);
  const after = addDebtNotes(book, [
    { kind: 'lent', name: 'hà', amount: 300000, note: '', repay: true },
  ]);
  const ha = after.wallets.find(w => w.name === 'Hà')!;
  expect(balance(after, ha)).toBe(200000);
  expect(() =>
    addDebtNotes(book, [
      { kind: 'lent', name: 'Lan', amount: 1000, note: '', repay: true },
    ]),
  ).toThrow('Chưa có Lan');
});

test('cùng một người thì cộng dồn, tên trùng loại khác thì tách riêng', () => {
  const note = { name: 'Nam', note: '', amount: 100000 };
  const data = addDebtNotes(initial, [
    { ...note, kind: 'lent' },
    { ...note, name: ' nam ', kind: 'lent' },
    { ...note, kind: 'debt' },
  ]);
  const [, lent, debt] = data.wallets;
  expect(data.wallets).toHaveLength(3);
  expect(balance(data, lent)).toBe(200000);
  expect(balance(data, debt)).toBe(-100000);
  expect(debt.name).toBe('Nam (2)');
});

test('nhắc trước một ngày và đúng ngày, không nhắc khoản đã xong', () => {
  const wallet = {
    ...initial.wallets[0],
    id: 'nam',
    name: 'Nam',
    kind: 'debt' as const,
    opening: -100000,
    due: '2026-12-21',
  };
  const now = new Date(2026, 11, 19, 12).getTime();
  const data = validate({ ...initial, wallets: [initial.wallets[0], wallet] });
  expect(debtReminders(data, now).map(r => new Date(r.time).getDate())).toEqual(
    [20, 21],
  );
  const paid = {
    ...data,
    wallets: [data.wallets[0], { ...wallet, opening: 0 }],
  };
  expect(debtReminders(paid, now)).toEqual([]);
});

test.each([
  ['mua 2 trà sữa 50k', 50000, 'food'],
  ['hai mươi nghìn ăn sáng', 20000, 'food'],
  ['đổ xăng 50 nghìn', 50000, 'transport'],
  ['mua 2 áo hai trăm nghìn', 200000, 'shopping'],
])('không hiểu sai số tiền và danh mục: %s', (line, amount, categoryId) => {
  expect(parseVoiceTransaction(line)).toMatchObject({ amount, categoryId });
});
