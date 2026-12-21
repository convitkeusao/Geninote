import { Entry } from '../src/domain/domain';
import {
  axisTop,
  compare,
  percentage,
  period,
  reportData,
  shiftPeriod,
  tick,
} from '../src/features/reports/utils/reportData';
const entry: Entry = {
  id: 'a',
  kind: 'expense',
  wallet: 'cash',
  amount: 75000,
  category: 'food',
  date: '2026-12-31',
  note: '',
};
const entries: Entry[] = [
  entry,
  {
    ...entry,
    id: 'b',
    amount: 25000,
    category: 'transport',
    date: '2027-01-01',
  },
  { ...entry, id: 'c', kind: 'income', category: 'salary', amount: 350000 },
  { ...entry, id: 'd', date: '2026-12-10' },
  { ...entry, id: 'e', kind: 'deposit', category: 'deposit' },
];
test('tuần qua năm mới cộng đúng khoản thu chi và tách danh mục', () => {
  const report = reportData(entries, '2027-01-01', 1, 'expense');
  expect(report).toMatchObject({
    from: '2026-12-28',
    to: '2027-01-03',
    income: 350000,
    expense: 100000,
    net: 250000,
  });
  expect(report.slices.map(x => [x.category, x.offset, x.share])).toEqual([
    ['food', 0, 0.75],
    ['transport', 0.75, 0.25],
  ]);
  expect(reportData(entries, '2027-01-01', 1, 'income').group).toEqual([
    entries[2],
  ]);
});
test('kỳ trống, ngày lẻ và nhiều giao dịch cùng danh mục', () => {
  expect(reportData(entries, '2026-01-01', 0, 'expense')).toMatchObject({
    list: [],
    total: 0,
    slices: [],
  });
  expect(reportData(entries, '2026-12-31', 0, 'expense').total).toBe(75000);
  expect(
    reportData(entries, '2026-12-31', 2, 'expense').slices[0].items,
  ).toHaveLength(2);
  expect(percentage(0.002)).toBe('<1%');
});
test('chọn tháng đúng ngày cuối và không chuyển sang tương lai', () => {
  expect(period('2024-02-03', 2).to).toBe('2024-02-29');
  expect(shiftPeriod('2026-12-31', 2, 1, '2027-01-03')).toBe('2027-01-01');
  expect(shiftPeriod('2027-01-01', 2, 1, '2027-01-03')).toBe('2027-01-03');
});
test('so với kỳ trước: kỳ đang chạy chỉ tính cùng số ngày', () => {
  const list: Entry[] = [
    { ...entry, id: '1', date: '2026-11-05', amount: 100 },
    { ...entry, id: '2', date: '2026-11-25', amount: 900 },
    { ...entry, id: '3', date: '2026-12-20', amount: 40 },
  ];
  expect(compare(list, '2026-12-22', 2, 'expense', '2026-12-22')).toEqual({
    name: 'cùng kỳ tháng 11',
    total: 100,
  });
  expect(compare(list, '2026-12-22', 2, 'expense', '2027-01-03')).toEqual({
    name: 'tháng 11/2026',
    total: 1000,
  });
  expect(compare(list, '2026-12-21', 0, 'expense', '2026-12-21')).toEqual({
    name: 'hôm qua',
    total: 40,
  });
  // 31/3 has no match in February: the whole month counts.
  expect(
    compare(
      [{ ...entry, date: '2026-02-28', amount: 7 }],
      '2026-03-30',
      2,
      'expense',
      '2026-03-30',
    ).total,
  ).toBe(7);
});
test('trục biểu đồ tròn số và luôn cao hơn cột', () => {
  expect([0, 980000, 1000000, 1200000, 2100000, 350].map(axisTop)).toEqual([
    1000000, 1000000, 1000000, 2000000, 5000000, 1000,
  ]);
  expect([500000, 1000000, 2500000].map(tick)).toEqual([
    '500k',
    '1tr',
    '2,5tr',
  ]);
});
