import React from 'react';
import {
  act,
  create,
  type ReactTestInstance,
  ReactTestRenderer,
} from 'react-test-renderer';
import { ScrollView, View } from 'react-native';
import Home from '../src/features/home/screens/Home';
import { PaperProvider } from 'react-native-paper';
import { darkTheme, lightTheme } from '../src/theme';
import { ProgressBar } from '../src/components';
import { Month } from '../src/features/home/components/Month';
import { homeReminders } from '../src/features/home';
import { type Data, Entry, initial, money } from '../src/domain/domain';

jest.mock(
  '../src/components/icons/icons',
  () => new Proxy({}, { get: () => () => null }),
);

// Bars that still move when a check fails would end the whole run.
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
          <PaperProvider theme={theme}>
            <Home
              history={action}
              wallets={action}
              menu={action}
              profile={action}
              steps={[]}
              remind={action}
              reminders={
                populated
                  ? [
                      {
                        id: 'd',
                        kind: 'debt',
                        title: 'Trả Anh Nam 500.000 đ',
                        detail: 'Đến hạn hôm nay',
                        late: false,
                      },
                    ]
                  : []
              }
              available={populated ? 123456789012 : 0}
              entries={populated ? [sample] : []}
              today="2026-12-17"
            />
          </PaperProvider>,
        );
      });
      // A whitespace-only JSX child in a pressable also crashes Android's renderer.
      for (const view of tree.root.findAllByType(View)) {
        expect(
          view.children.filter(child => typeof child === 'string'),
        ).toEqual([]);
      }
      // The header stays put: only what is below it scrolls.
      const scrolled = tree.root.findByType(ScrollView);
      const inside = (label: string) =>
        scrolled.findAllByProps({ accessibilityLabel: label }).length > 0;
      expect(inside('Mở menu')).toBe(false);
      expect(inside('Hồ sơ')).toBe(false);
      expect(
        tree.root.findAllByProps({ accessibilityLabel: 'Hồ sơ' }).length,
      ).toBeGreaterThan(0);
      const output = JSON.stringify(tree.toJSON());
      // Every block stays on the page, with zeros when there is no data yet.
      for (const label of ['Tổng quan', 'Tài khoản', 'Đã chi', 'Đã thu'])
        expect(output).toContain(label);
      // Nothing to remind of and nothing written down: what to do first.
      expect(output.includes('Bắt đầu')).toBe(!populated);
      expect(output.includes('Lời nhắc')).toBe(populated);
      expect(output.includes('Đến hạn hôm nay')).toBe(populated);
      expect(output).not.toContain('Sổ nợ');
      expect(output).not.toMatch(/Thứ |12\/2026/);
      expect(output.includes('500.000 đ')).toBe(populated);
      expect(output.includes('35.000 đ')).toBe(populated);
      expect(output).not.toContain('thiết lập');
      expect(output).toContain(populated ? '"123.456.789.012 "' : '"0 "');
      // Recording has one entry point, the + button outside this page.
      expect(output).not.toContain('Thêm');
      // The latest entries and the month's spending live on their own pages.
      expect(output).not.toContain('Ăn uống');
      await act(async () => tree.unmount());
    },
  );
});

test('lời nhắc: đủ mọi việc, nợ trước ngân sách', () => {
  const today = '2026-12-17';
  const budget = (id: string, category: string, limit: number) => ({
    id,
    category,
    limit,
    month: '2026-12',
  });
  const spend = (id: string, category: string, amount: number): Entry => ({
    ...sample,
    id,
    category,
    amount,
  });
  const food = budget('n1', 'food', 50000);
  const shopping = budget('n2', 'shopping', 100000);
  const data: Data = {
    ...initial,
    budgets: [food, shopping],
    entries: [spend('1', 'food', 43000), spend('2', 'shopping', 130000)],
  };
  const lines = (debts: Parameters<typeof homeReminders>[1]) =>
    homeReminders(data, debts, data.budgets, today).map(x => [
      x.id,
      x.title,
      x.detail,
      x.late,
    ]);
  const over = ['n2', 'Ngân sách Mua sắm', 'Vượt 30.000 đ', true];
  expect(homeReminders(data, [], [], today)).toEqual([]);
  const near = ['n1', 'Ngân sách Ăn uống', 'Đã dùng 86%', false];
  expect(lines([])).toEqual([over, near]);
  const hoa = {
    id: 'b',
    name: 'Hoa',
    kind: 'debt' as const,
    amount: 1500000,
    due: '2026-12-15',
  };
  const mai = {
    id: 'l',
    name: 'Mai',
    kind: 'lent' as const,
    amount: 200000,
    due: '2026-12-18',
  };
  const first = ['b', 'Bạn nợ Hoa 1.500.000 đ', 'Quá hạn 2 ngày', true];
  expect(lines([hoa])).toEqual([first, over, near]);
  expect(lines([hoa, mai])).toEqual([
    first,
    ['l', 'Mai nợ bạn 200.000 đ', 'Còn 1 ngày', false],
    over,
    near,
  ]);
});

const shownPart = (bar: ReactTestInstance) =>
  bar.findAll(x => x.props.accessibilityValue)[0].props.accessibilityValue.now;

// Both bars have the scale of the larger amount.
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
      <PaperProvider theme={lightTheme}>
        <Month {...{ income, expense, openIncome, openExpense }} />
      </PaperProvider>,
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
