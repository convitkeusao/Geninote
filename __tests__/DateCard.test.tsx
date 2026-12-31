import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { DateCard } from '../src/components/home/DateCard';
import { lightTheme, ThemeProvider } from '../src/theme';
import { day } from '../src/utils';
import { lunarDate, lunarText, shortLunar } from '../src/utils/lunar';

test.each([
  ['1985-01-21', '1 tháng Giêng năm Ất Sửu'],
  ['2007-02-17', '1 tháng Giêng năm Đinh Hợi'],
  ['2023-03-22', '1 tháng 2 nhuận năm Quý Mão'],
  ['2024-02-10', '1 tháng Giêng năm Giáp Thìn'],
  ['2025-01-28', '29 tháng Chạp năm Giáp Thìn'],
  ['2025-07-25', '1 tháng 6 nhuận năm Ất Tỵ'],
  ['2026-02-17', '1 tháng Giêng năm Bính Ngọ'],
  ['2027-02-06', '1 tháng Giêng năm Đinh Mùi'],
  ['2030-02-02', '1 tháng Giêng năm Canh Tuất'],
])('âm lịch Việt Nam %s', (date, text) => expect(lunarText(date)).toBe(text));

test('ngày âm viết gọn, có tháng nhuận', () => {
  expect(shortLunar('2025-07-25')).toEqual(['Âm lịch 1/6 nhuận', 'Năm Ất Tỵ']);
});

test('ngày âm nối tiếp nhau, không có ngày 0', () => {
  const at = new Date(2000, 0, 1, 12);
  let before = lunarDate(day(at));
  while (at.getFullYear() < 2060) {
    at.setDate(at.getDate() + 1);
    const next = lunarDate(day(at));
    if (next.day === 1) expect([29, 30]).toContain(before.day);
    else expect(next).toEqual({ ...before, day: before.day + 1 });
    before = next;
  }
});

test('card ngày: thứ, ngày dương, ngày âm, không có giờ', () => {
  let view!: ReactTestRenderer;
  act(() => {
    view = create(
      <ThemeProvider theme={lightTheme}>
        <DateCard today="2026-12-17" />
      </ThemeProvider>,
    );
  });
  const output = JSON.stringify(view.toJSON());
  for (const text of [
    '"Thứ Năm"',
    '"17"',
    '"Tháng 12, 2026"',
    '"Âm lịch 9/11"',
    '"Năm Bính Ngọ"',
    'Thứ Năm, 17 tháng 12, âm lịch 9 tháng 11 năm Bính Ngọ',
  ])
    expect(output).toContain(text);
  expect(output).not.toMatch(/\d\d:\d\d/);
  act(() => view.unmount());
});
