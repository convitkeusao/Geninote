import React from 'react';
import { TextInput } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider, Text } from 'react-native-paper';
import { Data, balance, initial, validate } from '../src/domain/domain';
import { GoalDetail } from '../src/features/goals/screens/GoalDetail';
import { GoalForm } from '../src/features/goals/screens/GoalForm';
import { GoalSheet } from '../src/features/goals/components/GoalSheet';
import { Goals } from '../src/features/goals/screens/Goals';
import { goalPlan, reachedOn } from '../src/features/goals/utils/goalPlan';
import { lightTheme } from '../src/theme';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const nothing = () => {};
const today = '2026-12-22';
const goal = (
  id: string,
  name: string,
  target: number,
  due?: string,
): Data['wallets'][number] => ({
  id,
  name,
  target,
  due,
  opening: 0,
  kind: 'goal',
  type: 'Du lịch',
  color: '#BCECE7',
  note: '',
});
const move = (
  id: string,
  from: string,
  to: string,
  amount: number,
  date: string,
) => [
  { id: id + '-out', wallet: from, kind: 'deposit', amount, date },
  { id: id + '-in', wallet: to, kind: 'withdraw', amount, date },
];
const data: Data = {
  ...initial,
  ready: true,
  wallets: [
    { ...initial.wallets[0], opening: 20000000 },
    goal('laptop', 'Laptop mới', 15000000, '2027-12-31'),
    goal('dalat', 'Du lịch Đà Lạt', 10000000, '2027-05-31'),
    goal('qua', 'Quà sinh nhật mẹ', 2000000),
  ],
  entries: [
    ...move('a', 'cash', 'dalat', 6000000, '2026-11-20'),
    ...move('b', 'dalat', 'cash', 500000, '2026-12-02'),
    ...move('c', 'cash', 'laptop', 1800000, '2026-12-05'),
    ...move('d', 'cash', 'qua', 2000000, '2026-12-10'),
  ].map(e => ({ ...e, category: e.kind, note: '' })) as Data['entries'],
};
const find = (id: string) => data.wallets.find(w => w.id === id)!;
let view: ReactTestRenderer;
const show = (page: React.ReactElement) =>
  act(() => {
    view = create(<PaperProvider theme={lightTheme}>{page}</PaperProvider>);
  });
afterEach(() => act(() => view?.unmount()));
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
            x.props.children === label ||
            x.props.children?.props?.children === label),
      )[0]
      .props.onPress(),
  );
const type = (label: string, text: string) =>
  act(() =>
    view.root
      .findAllByType(TextInput)
      .find(x => x.props.accessibilityLabel === label)!
      .props.onChangeText(text),
  );

test('danh sách: tổng chỉ tính mục tiêu đang để dành, đã đạt đứng riêng', () => {
  show(
    <Goals
      data={validate(data)}
      today={today}
      back={nothing}
      open={nothing}
      add={nothing}
    />,
  );
  const text = words();
  expect(text).toMatch(/7\.300\.000/);
  expect(text).toMatch(/trên tổng 25\.000\.000.* của 2 mục tiêu/);
  expect(text).toContain('Hạn 05/2027 · còn 5 tháng');
  expect(text).toContain('Hạn 12/2027 · còn 12 tháng');
  expect(text).toContain('55%');
  expect(text).toContain('12%');
  expect(text).toContain('Hoàn thành 10/12');
  expect(text.indexOf('Đà Lạt')).toBeLessThan(text.indexOf('Laptop'));
  expect(text.indexOf('Đã hoàn thành')).toBeLessThan(text.indexOf('Quà'));
});

test('danh sách trống mời thêm mục tiêu', () => {
  show(
    <Goals
      data={initial}
      today={today}
      back={nothing}
      open={nothing}
      add={nothing}
    />,
  );
  expect(words()).toContain('Chưa có mục tiêu nào');
});

test('gợi ý mỗi tháng đủ để kịp hạn, quá hạn hay đã đạt thì không gợi ý', () => {
  const plan = (due?: string, target = 10000000) =>
    goalPlan(data, { ...find('dalat'), due, target }, today).monthly;
  expect(plan('2027-05-31')).toBe(900000);
  expect(plan('2027-03-31')).toBe(1500000);
  expect(plan('2027-04-30', 10000001)).toBe(1200000);
  expect(plan('2026-12-31')).toBe(4500000);
  expect(plan('2026-11-30')).toBe(0);
  expect(plan()).toBe(0);
  expect(plan('2027-05-31', 5000000)).toBe(0);
  expect(reachedOn(data, find('qua'))).toBe('2026-12-10');
  expect(reachedOn(data, { ...find('dalat'), target: 5600000 })).toBe(
    undefined,
  );
});

test('chi tiết: còn thiếu, gợi ý và lịch sử ghi rõ ví', () => {
  show(
    <GoalDetail
      data={data}
      goal={find('dalat')}
      today={today}
      back={nothing}
      edit={nothing}
      remove={nothing}
      move={nothing}
      openEntry={nothing}
    />,
  );
  const text = words();
  expect(text).toMatch(/Còn thiếu 4\.500\.000.* \/ 10\.000\.000/);
  expect(text).toMatch(/Để dành 900\.000.*\/tháng là kịp 05\/2027/);
  const cash = initial.wallets[0].name;
  expect(text.indexOf('Rút ra về ' + cash)).toBeLessThan(
    text.indexOf('Để dành từ ' + cash),
  );
});

test('thêm và sửa mục tiêu', () => {
  const save = jest.fn();
  const form = (item?: Data['wallets'][number]) => (
    <GoalForm
      data={data}
      goal={item}
      today={today}
      back={nothing}
      save={save}
    />
  );
  show(form());
  press('Tạo mục tiêu');
  expect(save).not.toHaveBeenCalled();
  type('Số tiền cần để dành', '30.000.000');
  type('Tên mục tiêu', 'Xe máy');
  press('Xe cộ');
  press('Vàng');
  press('Tạo mục tiêu');
  const added = validate(save.mock.calls[0][0]).wallets;
  expect(added).toHaveLength(5);
  expect(added[0].id).toBe('cash');
  expect(added[4]).toMatchObject({
    name: 'Xe máy',
    kind: 'goal',
    type: 'Xe cộ',
    target: 30000000,
    color: '#FFDEA6',
  });
  act(() => view.unmount());
  show(form({ ...find('dalat'), opening: 300000, note: 'cũ' }));
  type('Tên mục tiêu', 'Đà Lạt');
  press('Lưu');
  expect(
    save.mock.calls[1][0].wallets.find((w: any) => w.id === 'dalat'),
  ).toMatchObject({
    name: 'Đà Lạt',
    opening: 300000,
    note: 'cũ',
    due: '2027-05-31',
  });
});

test('bảng Để dành / Rút ra: gợi ý sẵn, đủ mục tiêu, không rút quá số có', () => {
  const save = jest.fn();
  show(
    <GoalSheet
      data={data}
      goal={find('dalat')}
      today={today}
      start="save"
      close={nothing}
      save={save}
    />,
  );
  expect(words()).toMatch(/Để dành 900\.000/);
  press('Đủ mục tiêu');
  press('Để dành 4.500.000 đ');
  expect(balance(save.mock.calls[0][0], find('dalat'))).toBe(10000000);
  expect(save.mock.calls[0][1]).toContain('Đã đạt mục tiêu');
  press('Rút ra');
  type('Số tiền', '6.000.000');
  press('Rút ra 6.000.000 đ');
  expect(save).toHaveBeenCalledTimes(1);
  press('500k');
  press('Rút ra 500.000 đ');
  expect(balance(save.mock.calls[1][0], find('dalat'))).toBe(5000000);
});
