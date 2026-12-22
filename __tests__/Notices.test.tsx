import React from 'react';
import { TextInput } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider, Text } from 'react-native-paper';
import {
  Data,
  type DebtPerson,
  initial,
  monthlyOn,
  validate,
} from '../src/domain/domain';
import { debtReminders } from '../src/features/debts/utils/debts';
import Notices from '../src/features/notices/screens/Notices';
import OverlayHost from '../src/components/overlays/Overlays';
import { lightTheme } from '../src/theme';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const month = '2026-12';
const budget = (category: string, limit: number) => ({
  id: category,
  category,
  limit,
  month,
});
const cost = (category: string, amount: number) => ({
  id: 'e' + category,
  wallet: 'cash',
  kind: 'expense' as const,
  amount,
  category,
  note: '',
  date: month + '-05',
});
const data: Data = {
  ...initial,
  ready: true,
  reminders: true,
  wallets: [{ ...initial.wallets[0], opening: 5000000 }],
  budgets: [
    budget('food', 1000000),
    budget('utilities', 500000),
    budget('shopping', 1000000),
  ],
  entries: [
    cost('food', 810000),
    cost('utilities', 500000),
    cost('shopping', 1150000),
  ],
};
let view: ReactTestRenderer;
const set = jest.fn();
const openDebt = jest.fn();
const show = (
  value: Data,
  alerts = value.budgets,
  budgets = 3,
  debts: DebtPerson[] = [],
) =>
  act(() => {
    view = create(
      <PaperProvider theme={lightTheme}>
        <Notices
          data={value}
          budgets={budgets}
          alerts={alerts}
          debts={debts}
          today={month + '-22'}
          openDebt={openDebt}
          back={() => {}}
          open={() => {}}
          set={set}
        />
        <OverlayHost />
      </PaperProvider>,
    );
  });
beforeEach(() => {
  jest.useFakeTimers();
  set.mockClear();
});
afterEach(() => {
  act(() => view?.unmount());
  jest.useRealTimers();
});
const words = () =>
  view.root
    .findAllByType(Text)
    .map(x => [x.props.children].flat().join(''))
    .join('|');
const press = (label: string) =>
  act(() => {
    const found = view.root.findAll(
      x =>
        typeof x.props.onPress === 'function' &&
        x.props.accessibilityLabel === label,
    )[0];
    const button =
      found ??
      view.root.findAll(
        x => typeof x.props.on === 'function' && x.props.title === label,
      )[0];
    (button.props.onPress ?? button.props.on)();
  });
const type = (label: string, text: string) =>
  act(() =>
    view.root
      .findAllByType(TextInput)
      .find(x => x.props.accessibilityLabel === label)!
      .props.onChangeText(text),
  );

test('ngân sách cần chú ý xếp từ nặng nhất', () => {
  show(validate(data));
  const text = words();
  expect(text).toMatch(/Mua sắm\|Vượt 150\.000/);
  expect(text).toContain('Đã dùng hết');
  expect(text).toContain('Ăn uống|Đã dùng 81%');
  expect(text.indexOf('Mua sắm')).toBeLessThan(text.indexOf('Ăn uống'));
});

test('không có gì cần chú ý', () => {
  show(data, []);
  expect(words()).toContain('Mọi ngân sách đều ổn');
  act(() => view.unmount());
  show(data, [], 0);
  expect(words()).toContain('Chưa đặt ngân sách');
});

test('bốn công tắc riêng, dữ liệu cũ giữ nguyên trạng thái', () => {
  expect(monthlyOn(data)).toBe(true);
  expect(monthlyOn({ ...data, reminders: false })).toBe(false);
  expect(monthlyOn({ ...data, reminders: false, monthly: true })).toBe(true);
  show(data);
  press('Tổng kết cuối tháng');
  press('Nhắc hạn nợ');
  press('Nhắc ghi thu chi');
  press('Cảnh báo ngân sách');
  expect(set.mock.calls.flat()).toEqual([
    { monthly: false },
    { dueNotices: false },
    { reminders: false },
    { alerts: true },
  ]);
});

test('thêm, sửa, xóa giờ nhắc', () => {
  show(data);
  expect(words()).toContain('7:00|21:00|Thêm');
  press('Thêm giờ nhắc');
  type('Giờ', '25');
  press('Lưu');
  expect(set).not.toHaveBeenCalled();
  type('Giờ', '12');
  type('Phút', '5');
  press('Lưu');
  expect(set).toHaveBeenLastCalledWith({
    reminderTimes: ['07:00', '12:05', '21:00'],
  });
  press('Sửa giờ nhắc 7:00');
  type('Giờ', '21');
  press('Lưu');
  expect(set).toHaveBeenLastCalledWith({ reminderTimes: ['21:00'] });
  press('Sửa giờ nhắc 21:00');
  press('Xóa');
  expect(set).toHaveBeenLastCalledWith({ reminderTimes: ['07:00'] });
});

test('tắt nhắc hạn nợ thì không khoản nào được nhắc', () => {
  const now = new Date(2026, 11, 1).getTime();
  const debt: Data = {
    ...initial,
    wallets: [
      ...initial.wallets,
      {
        id: 'nam',
        name: 'Nam',
        kind: 'lent',
        type: 'Cho vay',
        opening: 200000,
        color: '#BCECE7',
        note: '',
        due: '2026-12-20',
      },
    ],
  };
  expect(debtReminders(debt, now)).toHaveLength(2);
  expect(debtReminders({ ...debt, dueNotices: false }, now)).toEqual([]);
});

test('giờ nhắc sai trong bản sao lưu bị từ chối', () => {
  expect(() => validate({ ...data, reminderTimes: ['7:00'] })).toThrow();
  expect(() => validate({ ...data, reminderTimes: ['24:00'] })).toThrow();
  expect(() => validate({ ...data, reminderTimes: ['06:30'] })).not.toThrow();
});

test('nợ quá hạn hiện đầu trang và mở được khoản nợ', () => {
  show(data, [], 3, [
    {
      id: 'nam',
      name: 'Nam',
      kind: 'lent',
      amount: 200000,
      due: month + '-20',
    },
  ]);
  expect(words()).toContain('Nợ đến hạn');
  expect(words()).toContain('quá hạn 2 ngày');
  press('Nam, Hạn 20/12 · quá hạn 2 ngày, +200.000 đ');
  expect(openDebt).toHaveBeenCalledWith('nam');
  show(data, []);
  expect(words()).not.toContain('Nợ đến hạn');
});
