import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider, Text } from 'react-native-paper';
import type { Entry } from '../src/domain/domain';
import { HistoryCalendar } from '../src/features/entries/screens/HistoryCalendar';
import {
  firstPick,
  monthDays,
  shiftMonth,
  weeksOf,
} from '../src/features/entries/utils/monthDays';
import { lightTheme } from '../src/theme';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const entry = (date: string, amount: number, kind = 'expense') =>
  ({
    id: date + amount,
    date,
    amount,
    kind,
    category: kind === 'income' ? 'salary' : 'food',
    wallet: 'cash',
    note: '',
  } as Entry);
const entries = [
  entry('2026-12-21', 200000),
  entry('2026-12-20', 15000000, 'income'),
  entry('2026-12-20', 120000),
  entry('2026-12-19', 900000),
  entry('2026-12-18', 40000),
  entry('2026-11-30', 70000),
];

test('cộng đúng thu và chi của tháng và của từng ngày', () => {
  const { income, expense, days } = monthDays(entries, '2026-12');
  expect([income, expense]).toEqual([15000000, 1260000]);
  expect(days.size).toBe(4);
  expect(days.get('2026-12-19')).toEqual({ income: 0, expense: 900000 });
  expect(days.get('2026-12-20')).toEqual({ income: 15000000, expense: 120000 });
});

test('tuần bắt đầu từ thứ Hai, đủ ngày trong mọi tháng', () => {
  const december = weeksOf('2026-12');
  expect(december[0].slice(0, 2)).toEqual(['', '2026-12-01']);
  expect(december).toHaveLength(5);
  // February 2027 starts on a Monday and needs only four weeks.
  expect(weeksOf('2027-02')).toHaveLength(5);
  expect(weeksOf('2027-02').flat().filter(Boolean)).toHaveLength(28);
  // August 2026 starts on a Saturday and needs six.
  expect(weeksOf('2026-08')).toHaveLength(6);
  expect(weeksOf('2024-02').flat()).toContain('2024-02-29');
  expect(shiftMonth('2027-01', -1)).toBe('2026-12');
  expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  expect(firstPick(entries, '2026-12', '2026-12-22')).toBe('2026-12-22');
  expect(firstPick(entries, '2026-11', '2026-12-22')).toBe('2026-11-30');
  expect(firstPick(entries, '2026-10', '2026-12-22')).toBe('2026-10-01');
});

test('lịch hiện tổng tháng, giao dịch của ngày chọn, không sang tháng sau', () => {
  const setDate = jest.fn();
  const open = jest.fn();
  let view!: ReactTestRenderer;
  act(() => {
    view = create(
      <PaperProvider theme={lightTheme}>
        <HistoryCalendar
          entries={entries}
          date="2026-12-20"
          setDate={setDate}
          today="2026-12-22"
          list={jest.fn()}
          report={jest.fn()}
          add={jest.fn()}
          walletName={() => 'Tiền mặt'}
          open={open}
        />
      </PaperProvider>,
    );
  });
  const words = view.root
    .findAllByType(Text)
    .map(x => [x.props.children].flat().join(''));
  expect(words).toEqual(
    expect.arrayContaining([
      'Tháng 12/2026',
      '+15.000.000',
      '−1.260.000',
      '+13.740.000',
    ]),
  );
  const labelled = (label: string) =>
    view.root.findAll(x => x.props.accessibilityLabel === label)[0].props;
  expect(labelled('Tháng sau').disabled).toBe(true);
  expect(labelled('Ngày 25').disabled).toBe(true);
  // Both kinds on the 20th.
  labelled('Ngày 20, chi 120.000 đ, thu 15.000.000 đ');
  act(() => labelled('Ngày 19, chi 900.000 đ').onPress());
  expect(setDate).toHaveBeenLastCalledWith('2026-12-19');
  act(() => labelled('Tháng trước').onPress());
  expect(setDate).toHaveBeenLastCalledWith('2026-11-30');
  act(() => view.unmount());
});
