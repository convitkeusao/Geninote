import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider, Text } from 'react-native-paper';
import { Budget, Data, Entry, initial, validate } from '../src/domain/domain';
import { BudgetDetail } from '../src/features/budgets/screens/BudgetDetail';
import {
  BudgetForm,
  limitPresets,
} from '../src/features/budgets/screens/BudgetForm';
import { carryBudgets, withBudget, withoutBudget } from '../src/domain/finance';
import { lightTheme } from '../src/theme';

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
        <PaperProvider theme={lightTheme}>{page}</PaperProvider>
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
    .map(x => [x.props.children].flat().join(''))
    .join('|');
const press = (label: string) =>
  act(() =>
    view.root
      .findAll(
        x =>
          !!x.props.onPress &&
          (x.props.accessibilityLabel === label ||
            x.props.label === label ||
            x.props.children === label),
      )[0]
      .props.onPress(),
  );
const form = (value: Data, budget?: Budget) =>
  show(
    <BudgetForm
      data={value}
      budget={budget}
      month="2026-12"
      today={today}
      back={() => {}}
      save={save}
      remove={remove}
    />,
  );
const detail = (value: Data) =>
  show(
    <BudgetDetail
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
  expect(words()).toContain('Danh mục bị mờ là đã có ngân sách');
  const taken = view.root.findAll(
    x => x.props.accessibilityLabel === 'Ăn uống' && !!x.props.onPress,
  )[0];
  expect(taken.props.disabled).toBe(true);
  press('Lưu ngân sách');
  expect(save).not.toHaveBeenCalled();
  press('Giải trí');
  press('2 tr');
  press('Lưu ngân sách');
  const next: Data = save.mock.calls[0][0];
  expect(next.budgets[0]).toMatchObject({
    category: 'entertainment',
    limit: 2_000_000,
    month: '2026-12',
  });
  expect(next.repeatBudgets).toEqual(['food', 'entertainment']);
  expect(validate(next)).toBe(next);
});

test('sửa: danh mục cố định, tắt được lặp lại, xóa được', () => {
  form(data, food);
  expect(words()).toMatch(/Ăn uống\|Tháng 12\/2026 · đã chi 3\.240\.000 đ/);
  expect(words()).toContain('3 tr|4 tr|5 tr|6 tr');
  expect(words()).not.toContain('Giải trí');
  press('5 tr');
  press('Lặp lại mỗi tháng');
  press('Xóa ngân sách');
  expect(remove).toHaveBeenCalledWith(food);
  act(() =>
    view.root
      .findAll(
        x =>
          x.props.accessibilityLabel === 'Lặp lại mỗi tháng' && x.props.onPress,
      )[0]
      .props.onPress(),
  );
  press('Lặp lại mỗi tháng');
  press('Lưu thay đổi');
  const next: Data = save.mock.calls[0][0];
  expect(next.budgets).toEqual([{ ...food, limit: 5_000_000 }]);
  expect(next.repeatBudgets).toEqual([]);
});

test('chi tiết: phần trăm, gợi ý mỗi ngày và các khoản chi', () => {
  detail(data);
  expect(words()).toMatch(/Còn lại · Tháng 12\|81%\|760\.000 đ/);
  expect(words()).toContain('Đã chi 3.240.000 / 4.000.000 đ');
  expect(words()).toContain('Còn 10 ngày, nên chi ≤ 76.000 đ/ngày');
  expect(words()).toMatch(/Ăn trưa\|21\/12 · Tiền mặt\|−3\.240\.000 đ/);
});

test('chi tiết khi vượt hạn mức', () => {
  detail({ ...data, entries: [lunch(4_500_000)] });
  expect(words()).toMatch(/Vượt hạn mức · Tháng 12\|112%\|500\.000 đ/);
  expect(words()).toContain('Còn 10 ngày, nên hạn chế chi thêm');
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

test('mức chọn nhanh quanh hạn mức đang sửa', () => {
  expect(limitPresets()).toEqual([1e6, 2e6, 3e6, 5e6]);
  expect(limitPresets(4e6)).toEqual([3e6, 4e6, 5e6, 6e6]);
  expect(limitPresets(1e6)).toEqual([1e6, 2e6, 3e6, 4e6]);
  expect(limitPresets(500000)).toEqual([400000, 500000, 600000, 700000]);
});
