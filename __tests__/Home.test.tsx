import React from 'react';
import {
  act,
  create,
  type ReactTestInstance,
  ReactTestRenderer,
} from 'react-test-renderer';
import { ScrollView, View } from 'react-native';
import HomeScreen from '../src/screens/home/HomeScreen';
import { darkTheme, lightTheme, ThemeProvider } from '../src/theme';
import { ProgressBar } from '../src/components/common';
import { MonthSummary } from '../src/components/home/MonthSummary';
import { Entry, money } from '../src/utils';

jest.mock(
  '../src/components/common/icons/icons',
  () => new Proxy({}, { get: () => () => null }),
);

jest.useFakeTimers();

const sample: Entry = {
  id: '1',
  wallet: 'cash',
  kind: 'expense',
  amount: 35000,
  date: '2026-12-05',
  category: 'food',
  note: '',
};
describe.each([
  ['sáng', lightTheme],
  ['tối', darkTheme],
] as const)('Tổng quan %s', (_, theme) => {
  test.each([false, true])(
    'hiển thị an toàn khi có dữ liệu = %s',
    async populated => {
      const action = jest.fn();
      let tree!: ReactTestRenderer;
      await act(async () => {
        tree = create(
          <ThemeProvider theme={theme}>
            <HomeScreen
              history={action}
              wallets={action}
              menu={action}
              profile={action}
              steps={[]}
              available={populated ? 123456789012 : 0}
              entries={populated ? [sample] : []}
              today="2026-12-17"
            />
          </ThemeProvider>,
        );
      });
      for (const view of tree.root.findAllByType(View)) {
        expect(
          view.children.filter(child => typeof child === 'string'),
        ).toEqual([]);
      }
      const scrolled = tree.root.findByType(ScrollView);
      const inside = (label: string) =>
        scrolled.findAllByProps({ accessibilityLabel: label }).length > 0;
      expect(inside('Mở menu')).toBe(false);
      expect(inside('Hồ sơ')).toBe(false);
      expect(
        tree.root.findAllByProps({ accessibilityLabel: 'Hồ sơ' }).length,
      ).toBeGreaterThan(0);
      const output = JSON.stringify(tree.toJSON());
      for (const label of ['Tổng quan', 'Tài khoản', 'Đã chi', 'Đã thu'])
        expect(output).toContain(label);
      expect(output.includes('Bắt đầu')).toBe(!populated);
      expect(output.includes('Lời nhắc')).toBe(false);
      expect(output).not.toContain('Sổ nợ');
      expect(output).toContain('Tháng 12, 2026');
      expect(output).toContain('Âm lịch 9/11');
      expect(output.includes('35.000 đ')).toBe(populated);
      expect(output).not.toContain('thiết lập');
      expect(output).toContain(populated ? '"123.456.789.012 "' : '"0 "');
      expect(output).not.toContain('Thêm');
      expect(output).not.toContain('Ăn uống');
      await act(async () => tree.unmount());
    },
  );
});

const shownPart = (bar: ReactTestInstance) =>
  bar.findAll(x => x.props.accessibilityValue)[0].props.accessibilityValue.now;

test.each([
  [100000, 35000, [35, 100]],
  [55555, 0, [0, 100]],
  [100000, 125000, [100, 80]],
  [0, 35000, [100, 0]],
  [0, 0, [0, 0]],
])('tháng này: thu %d, chi %d', async (income, expense, bars) => {
  const openIncome = jest.fn();
  const openExpense = jest.fn();
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(
      <ThemeProvider theme={lightTheme}>
        <MonthSummary {...{ income, expense, openIncome, openExpense }} />
      </ThemeProvider>,
    );
  });
  const output = JSON.stringify(tree.toJSON());
  expect(output).toContain('Đã chi, ' + money(expense));
  expect(output).toContain('Đã thu, ' + money(income));
  expect(tree.root.findAllByType(ProgressBar).map(shownPart)).toEqual(bars);
  const press = (start: string) =>
    tree.root
      .findAll(
        x => x.props.accessibilityLabel?.startsWith(start) && x.props.onPress,
      )[0]
      .props.onPress();
  press('Đã chi');
  press('Đã thu');
  expect(openExpense).toHaveBeenCalledTimes(1);
  expect(openIncome).toHaveBeenCalledTimes(1);
  await act(async () => tree.unmount());
});
