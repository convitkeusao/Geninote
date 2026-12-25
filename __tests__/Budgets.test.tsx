import React from 'react';
import { TextInput } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Budget, Data, Entry, initial, validate } from '../src/utils';
import { BudgetDetailScreen } from '../src/screens/budgets/BudgetDetailScreen';
import { BudgetFormScreen } from '../src/screens/budgets/BudgetFormScreen';
import BudgetListScreen from '../src/screens/budgets/BudgetListScreen';
import OverlayHost from '../src/components/common/overlays/OverlayHost';
import {
  carryBudgets,
  withBudget,
  withoutBudget,
} from '../src/utils/financeData';
import { lightTheme, ThemeProvider } from '../src/theme';
import { Text } from '../src/components/common';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const today = '2026-12-21';
const food: Budget = {
  id: 'f',
  category: 'food',
  limit: 4_000_000,
  month: '2026-12',
};
const lunch = (amount: number, note = 'Ăn trưa'): Entry => ({
  id: note,
  wallet: 'cash',
  kind: 'expense',
  amount,
  date: today,
  category: 'food',
  note,
});
const data: Data = {
  ...initial,
  ready: true,
  wallets: [{ ...initial.wallets[0], opening: 9_000_000 }],
  budgets: [food],
  repeatBudgets: ['food'],
  entries: [lunch(3_240_000)],
};
const save = jest.fn();
const remove = jest.fn();
let view: ReactTestRenderer;
const show = (page: React.ReactElement) =>
  act(() => {
    view = create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 412, height: 917 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <ThemeProvider theme={lightTheme}>{page}</ThemeProvider>
      </SafeAreaProvider>,
    );
  });
afterEach(() => {
  act(() => view?.unmount());
  jest.clearAllMocks();
});
const words = () =>
  view.root
    .findAllByType(Text)
    .map(x =>
      [x.props.children]
        .flat()
        .map(c => c?.props?.children ?? c)
        .join(''),
    )
    .join('|');
const press = (label: string) =>
  act(() =>
    view.root
      .findAll(
        x =>
          !!x.props.onPress &&
          (x.props.accessibilityLabel === label ||
            x.props.label === label ||
            x.props.title === label ||
            x.props.children === label),
      )[0]
      .props.onPress(),
  );
const form = (value: Data, budget?: Budget) =>
  show(
    <BudgetFormScreen
      data={value}
      budget={budget}
      month="2026-12"
      today={today}
      back={() => {}}
      save={save}
    />,
  );
const type = (text: string) =>
  act(() => view.root.findByType(TextInput).props.onChangeText(text));
const detail = (value: Data) =>
  show(
    <BudgetDetailScreen
      data={value}
      budget={food}
      today={today}
      back={() => {}}
      edit={() => {}}
      remove={remove}
      openEntry={() => {}}
    />,
  );

test('thêm: danh mục đã có thì mờ, lưu kèm lặp lại', () => {
  form(data);
  expect(words()).toContain('Ngân sách tháng 12');
  const taken = view.root.findAll(
    x => x.props.accessibilityLabel === 'Ăn uống' && !!x.props.onPress,
  )[0];
  expect(taken.props.disabled).toBe(true);
  const greyedOut = () =>
    view.root.findAll(x => x.props.title === 'Lưu' && !!x.props.onPress)[0]
      .props.off;
  expect(greyedOut()).toBe(true);
  press('Giải trí');
  type('2.000.000');
  expect(greyedOut()).toBe(false);
  press('Lưu');
  const next: Data = save.mock.calls[0][0];
  expect(next.budgets[0]).toMatchObject({
    category: 'entertainment',
    limit: 2_000_000,
    month: '2026-12',
  });
  expect(next.repeatBudgets).toEqual(['food', 'entertainment']);
  expect(validate(next)).toBe(next);
});

test('sửa: danh mục cố định, tắt được lặp lại', () => {
  form(data, food);
  expect(words()).toContain('Sửa ngân sách');
  expect(words()).toContain('Ăn uống');
  expect(words()).not.toContain('Giải trí');
  type('5.000.000');
  press('Lặp lại mỗi tháng');
  press('Lưu');
  const next: Data = save.mock.calls[0][0];
  expect(next.budgets).toEqual([{ ...food, limit: 5_000_000 }]);
  expect(next.repeatBudgets).toEqual([]);
});

const list = (value: Data, setDate = jest.fn(), open = jest.fn()) =>
  show(
    <>
      <BudgetListScreen
        d={value}
        date={today}
        setDate={setDate}
        today={today}
        back={() => {}}
        add={() => {}}
        open={open}
      />
      <OverlayHost />
    </>,
  );

test('danh sách: còn lại, đã chi và từng danh mục', () => {
  const open = jest.fn();
  list(data, jest.fn(), open);
  expect(words()).toMatch(
    /Tháng 12\|Còn lại\|760\.000 đ\|Đã chi 3\.240\.000 \/ 4\.000\.000 đ\|Ăn uống\|Còn 760\.000 đ/,
  );
  press('Ăn uống, Còn 760.000 đ');
  expect(open).toHaveBeenCalledWith(food);
});

test('danh sách khi vượt', () => {
  list({ ...data, entries: [lunch(4_500_000)] });
  expect(words()).toMatch(/\|Vượt\|500\.000 đ\|/);
  expect(words()).toContain('Ăn uống|Vượt 500.000 đ');
});

test('đổi được sang tháng khác, kể cả khi tháng này chưa có', () => {
  const setDate = jest.fn();
  list({ ...data, budgets: [{ ...food, month: '2026-11' }] }, setDate);
  expect(words()).toContain('Chưa có ngân sách');
  press('Tháng 12');
  press('Tháng 11 năm 2026');
  expect(setDate.mock.calls[0][0]).toMatch(/^2026-11/);
});

test('chi tiết: còn lại, đã chi và các khoản chi', () => {
  detail(data);
  expect(words()).toBe(
    'Ăn uống|Còn lại|760.000 đ|Đã chi 3.240.000 / 4.000.000 đ|Ăn trưa|Hôm nay|−3.240.000 đ',
  );
});

test('chi tiết khi vượt hạn mức, và khi chưa chi gì', () => {
  detail({ ...data, entries: [lunch(4_500_000)] });
  expect(words()).toContain('Vượt|500.000 đ');
  act(() => view.unmount());
  detail({ ...data, entries: [] });
  expect(words()).toContain('Chưa có khoản chi nào');
});

test('lặp lại: tự có ở các tháng sau, mỗi danh mục một lần', () => {
  const next = carryBudgets(data, '2027-02-03');
  expect(next.budgets.map(b => [b.month, b.limit])).toEqual([
    ['2026-12', 4_000_000],
    ['2027-01', 4_000_000],
    ['2027-02', 4_000_000],
  ]);
  expect(validate(next)).toBe(next);
  expect(carryBudgets(next, '2027-02-20')).toBe(next);
  const off = { ...data, repeatBudgets: [] };
  expect(carryBudgets(off, '2027-02-03')).toBe(off);
});

test('xóa tháng mới nhất thì thôi lặp, xóa tháng cũ thì không', () => {
  const two = carryBudgets(data, '2027-01-03');
  const newest = withoutBudget(two, two.budgets[1]);
  expect(newest.repeatBudgets).toEqual([]);
  expect(carryBudgets(newest, '2027-01-03')).toBe(newest);
  expect(withoutBudget(two, food).repeatBudgets).toEqual(['food']);
});

test('thêm cho tháng cũ có lặp lại thì đủ tới tháng này', () => {
  const next = withBudget(
    { ...data, budgets: [] },
    { ...food, month: '2026-10' },
    true,
    today,
  );
  expect(next.budgets.map(b => b.month)).toEqual([
    '2026-10',
    '2026-11',
    '2026-12',
  ]);
});
