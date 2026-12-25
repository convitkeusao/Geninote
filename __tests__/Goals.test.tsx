import React from 'react';
import { TextInput } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Data, initial, percentOf, validate } from '../src/utils';
import { GoalDetailScreen } from '../src/screens/goals/GoalDetailScreen';
import { GoalFormScreen } from '../src/screens/goals/GoalFormScreen';
import { GoalListScreen } from '../src/screens/goals/GoalListScreen';
import { goalPlan } from '../src/utils/goalPlan';
import { lightTheme, ThemeProvider } from '../src/theme';
import { Text } from '../src/components/common';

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
    view = create(<ThemeProvider theme={lightTheme}>{page}</ThemeProvider>);
  });
afterEach(() => act(() => view?.unmount()));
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

test('danh sách: tổng đã để dành, gần hạn đứng trước, đã đạt đứng cuối', () => {
  show(
    <GoalListScreen
      data={validate(data)}
      today={today}
      back={nothing}
      open={nothing}
      add={nothing}
    />,
  );
  const text = words();
  expect(text).toMatch(/Đã để dành\|9\.300\.000/);
  expect(text).toContain('05/2027 · còn 5 tháng');
  expect(text).toContain('12/2027 · còn 12 tháng');
  expect(text).toContain('55%');
  expect(text).toContain('12%');
  expect(text).toContain('Đã đạt');
  expect(text.indexOf('Đà Lạt')).toBeLessThan(text.indexOf('Laptop'));
  expect(text.indexOf('Laptop')).toBeLessThan(text.indexOf('Quà'));
});

test('danh sách trống mời thêm mục tiêu', () => {
  show(
    <GoalListScreen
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
});

test('chi tiết: còn thiếu, gợi ý và lịch sử ghi rõ ví', () => {
  show(
    <GoalDetailScreen
      data={data}
      goal={find('dalat')}
      today={today}
      back={nothing}
      edit={nothing}
      remove={nothing}
      put={nothing}
      take={nothing}
      openEntry={nothing}
    />,
  );
  const text = words();
  expect(text).toMatch(/55% của 10\.000\.000/);
  expect(text).toMatch(/Còn thiếu\|4\.500\.000/);
  expect(text).toMatch(/Mỗi tháng\|900\.000/);
  const cash = initial.wallets[0].name;
  expect(text.indexOf('Rút ra về ' + cash)).toBeLessThan(
    text.indexOf('Để dành từ ' + cash),
  );
});

test('thêm và sửa mục tiêu', () => {
  const save = jest.fn();
  const form = (item?: Data['wallets'][number]) => (
    <GoalFormScreen
      data={data}
      goal={item}
      today={today}
      back={nothing}
      save={save}
    />
  );
  show(form());
  press('Lưu');
  expect(save).not.toHaveBeenCalled();
  type('Số tiền cần để dành', '30.000.000');
  type('Tên mục tiêu', 'Xe máy');
  press('Xe cộ');
  press('Lưu');
  const added = validate(save.mock.calls[0][0]).wallets;
  expect(added).toHaveLength(5);
  expect(added[0].id).toBe('cash');
  expect(added[4]).toMatchObject({
    name: 'Xe máy',
    kind: 'goal',
    type: 'Xe cộ',
    target: 30000000,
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

test('phần trăm không bị hụt vì phép chia, và chỉ đủ mới là 100%', () => {
  for (let n = 0; n <= 100; n++)
    expect(percentOf(n * 100_000, 10_000_000)).toBe(n);
  expect(percentOf(9_999_999, 10_000_000)).toBe(99);
});
