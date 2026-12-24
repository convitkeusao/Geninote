import { Entry } from '../src/domain/domain';
import {
  compare,
  monthRange,
  percentage,
  reportData,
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
test('tháng chỉ cộng đúng loại, danh mục lớn đứng trước', () => {
  const report = reportData(
    [...entries, { ...entries[1], id: 'f', date: '2026-12-02' }],
    '2026-12-15',
    'expense',
  );
  expect(report.total).toBe(175000);
  expect(report.slices.map(x => [x.category, x.items.length])).toEqual([
    ['food', 2],
    ['transport', 1],
  ]);
  expect(report.slices[1].share).toBeCloseTo(1 / 7);
  expect(reportData(entries, '2026-12-15', 'income').total).toBe(350000);
  expect(reportData(entries, '2026-01-01', 'expense')).toEqual({
    total: 0,
    slices: [],
  });
  expect(percentage(0.002)).toBe('<1%');
});
test('tháng có đúng ngày cuối', () => {
  expect(monthRange('2024-02-03')).toEqual({
    from: '2024-02-01',
    to: '2024-02-29',
  });
});
test('so với tháng trước: tháng đang chạy chỉ tính cùng số ngày', () => {
  const list: Entry[] = [
    { ...entry, id: '1', date: '2026-11-05', amount: 100 },
    { ...entry, id: '2', date: '2026-11-25', amount: 900 },
    { ...entry, id: '3', date: '2026-12-20', amount: 40 },
  ];
  expect(compare(list, '2026-12-22', 'expense', '2026-12-22')).toEqual({
    name: 'cùng kỳ tháng 11',
    total: 100,
  });
  expect(compare(list, '2026-12-22', 'expense', '2027-01-03')).toEqual({
    name: 'tháng 11/2026',
    total: 1000,
  });
  // 31/3 has no match in February: the whole month counts.
  expect(
    compare(
      [{ ...entry, date: '2026-02-28', amount: 7 }],
      '2026-03-30',
      'expense',
      '2026-03-30',
    ).total,
  ).toBe(7);
});
