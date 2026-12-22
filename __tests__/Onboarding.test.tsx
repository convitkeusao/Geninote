import React from 'react';
import { TextInput } from 'react-native';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { Button, PaperProvider, TouchableRipple } from 'react-native-paper';
import { createEntryDraft, setupWallets } from '../src/domain/finance';
import { Data, Entry, day, initial, validate } from '../src/domain/domain';
import {
  BudgetStep,
  DebtStep,
  shareOut,
} from '../src/features/onboarding/screens/Onboarding';
import { EntryForm } from '../src/features/entries/screens/EntryForm';
import OverlayHost from '../src/components/overlays/Overlays';
import { saveDebt } from '../src/features/debts/utils/debts';
import { CreateWallet } from '../src/features/onboarding/screens/CreateWallet';
import { lightTheme } from '../src/theme';
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

let tree: ReactTestRenderer;
async function show(node: React.ReactElement) {
  await act(async () => {
    tree = create(<PaperProvider theme={lightTheme}>{node}</PaperProvider>);
  });
}
afterEach(async () => {
  await act(async () => tree?.unmount());
});
const type = (label: string, text: string) =>
  act(async () =>
    tree.root
      .findAllByType(TextInput)
      .find(x => x.props.accessibilityLabel === label)!
      .props.onChangeText(text),
  );
const press = (label: string) =>
  act(async () => {
    const button = tree.root
      .findAllByType(Button)
      .find(x => x.props.children === label);
    const target =
      button ??
      tree.root
        .findAllByType(TouchableRipple)
        .filter(x => x.props.onPress)
        .find(
          x =>
            x.props.accessibilityLabel === label ||
            JSON.stringify(texts(x)).includes(`"${label}"`),
        )!;
    target.props.onPress();
  });
/** Every string drawn inside a node. */
const texts = (node: { children: any[] }): string[] =>
  node.children.flatMap(x => (typeof x === 'string' ? [x] : texts(x)));

test('tạo ví: giữ đúng số tiền, dữ liệu hợp lệ', async () => {
  const wallets = setupWallets(initial, '500000', '70000');
  expect(wallets.map(w => [w.name, w.opening])).toEqual([
    ['Tiền mặt', 500000],
    ['Tài khoản online', 70000],
  ]);
  validate({ ...initial, wallets });
  // No online wallet when there is no money in it.
  expect(setupWallets(initial, '500000', '')).toHaveLength(1);

  const done = jest.fn();
  await show(
    <CreateWallet
      cash="500000"
      setCash={jest.fn()}
      online="70000"
      setOnline={jest.fn()}
      done={done}
    />,
  );
  expect(texts(tree.root)).toContain('570.000 đ');
  await press('Hoàn tất');
  expect(done).toHaveBeenCalledTimes(1);
});

test('giao dịch đầu tiên: bắt nhập số tiền, lưu đúng, bỏ qua sang bước sau', async () => {
  const save = jest.fn();
  const skip = jest.fn();
  await show(<EntryForm d={initial} save={save} skip={skip} />);
  expect(texts(tree.root)).toContain('Bước 1/3');
  const greyedOut = () =>
    tree.root.findAll(x => x.props.children === 'Lưu' && !!x.props.onPress)[0]
      .props.disabled;
  expect(greyedOut()).toBe(true);
  await press('Lưu');
  expect(save).not.toHaveBeenCalled();
  await type('Số tiền', '45.000');
  expect(greyedOut()).toBe(false);
  await type('Thêm ghi chú', ' Phở ');
  await press('Đi lại');
  await press('Lưu');
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({
      kind: 'expense',
      amount: 45000,
      category: 'transport',
      note: 'Phở',
      date: day(),
      wallet: 'cash',
    }),
  );
  await press('Khoản thu');
  await press('Lưu');
  expect(save).toHaveBeenLastCalledWith(
    expect.objectContaining({ kind: 'income', category: 'salary' }),
  );
  await press('Bỏ qua');
  expect(skip).toHaveBeenCalledTimes(1);
});

test('cùng một form để sửa: giữ mã, kỳ lặp và tệp', async () => {
  const save = jest.fn();
  const back = jest.fn();
  const old: Entry = {
    id: 'cũ',
    wallet: 'cash',
    kind: 'expense',
    amount: 90000,
    date: '2026-12-01',
    category: 'family',
    note: 'Quà',
    repeat: 'monthly',
    repeatUntil: '2027-06-01',
    attachment: 'file:///a.jpg',
  };
  await show(
    <EntryForm
      d={{ ...initial, entries: [old] }}
      entry={old}
      save={save}
      back={back}
    />,
  );
  const seen = texts(tree.root);
  expect(seen).toEqual(
    expect.arrayContaining(['Sửa giao dịch', 'Hằng tháng', 'Đã đính kèm']),
  );
  expect(seen).toContain('Đến 01/06/2027');
  // Picked outside the common ones, so it takes the last place.
  expect(seen).toContain('Gia đình');
  expect(seen).not.toContain('Khác');
  expect(seen).not.toContain('Bỏ qua');
  await press('Lưu');
  expect(save).toHaveBeenLastCalledWith(old);
  await type('Số tiền', '95.000');
  await act(async () =>
    tree.root
      .findAll(x => x.props.children === 'Xem tất cả' && !!x.props.onPress)[0]
      .props.onPress(),
  );
  await press('Học tập');
  await press('Lưu');
  expect(save).toHaveBeenLastCalledWith({
    ...old,
    amount: 95000,
    category: 'education',
  });
});

test('chọn kỳ lặp lại thì hiện thêm ngày kết thúc', async () => {
  const save = jest.fn();
  await show(
    <>
      <EntryForm d={initial} save={save} back={jest.fn()} />
      <OverlayHost />
    </>,
  );
  expect(texts(tree.root)).toContain('Ghi giao dịch');
  await type('Số tiền', '20.000');
  await press('Lặp lại');
  await act(async () =>
    tree.root
      .findAll(
        x => !!x.props.on && JSON.stringify(texts(x)).includes('"Hằng tuần"'),
      )
      .pop()!
      .props.on(),
  );
  expect(texts(tree.root)).toEqual(
    expect.arrayContaining(['Hằng tuần', 'Không giới hạn']),
  );
  await press('Lưu');
  expect(save.mock.calls[0][0]).toMatchObject({ repeat: 'weekly' });
});

test('giao dịch của mục tiêu cũ không đổi được loại', async () => {
  const moved = { ...createEntryDraft(initial, false)!.item };
  Object.assign(moved, { kind: 'deposit', category: 'deposit', amount: 5000 });
  const save = jest.fn();
  await show(
    <EntryForm d={initial} entry={moved} save={save} back={jest.fn()} />,
  );
  expect(texts(tree.root)).not.toContain('Danh mục');
  await press('Lưu');
  expect(save.mock.calls[0][0]).toMatchObject({
    kind: 'deposit',
    category: 'deposit',
  });
});

test('chia ngân sách luôn khớp tổng, kể cả số lẻ và số nhỏ', () => {
  expect(shareOut(8_000_000)).toEqual({
    food: 3_000_000,
    transport: 1_000_000,
    utilities: 1_500_000,
    shopping: 1_500_000,
    other_expense: 1_000_000,
  });
  for (const total of [0, 1, 30_000, 123_456, 7_777_777]) {
    const parts = Object.values(shareOut(total));
    expect(parts.reduce((a, b) => a + b, 0)).toBe(total);
    expect(Math.min(...parts)).toBeGreaterThanOrEqual(0);
  }
});

test('ngân sách: sửa một danh mục thì tổng đổi theo', async () => {
  const save = jest.fn();
  await show(<BudgetStep month="2026-12" save={save} skip={jest.fn()} />);
  await press('8 tr');
  await type('Ngân sách Ăn uống', '4.000.000');
  const total = tree.root
    .findAllByType(TextInput)
    .find(x => x.props.accessibilityLabel === 'Chi tối đa mỗi tháng')!;
  expect(total.props.value).toBe('9.000.000');
  await press('Lưu');
  const [budgets, alerts] = save.mock.calls[0];
  expect(alerts).toBe(true);
  expect(budgets).toHaveLength(5);
  const data: Data = { ...initial, budgets };
  expect(() => validate(data)).not.toThrow();
});

test('sổ nợ: cho vay là số dương, đi vay là số âm', async () => {
  const save = jest.fn();
  await show(<DebtStep save={save} skip={jest.fn()} paste={jest.fn()} />);
  await type('Số tiền', '500.000');
  await press('Lưu');
  expect(save).not.toHaveBeenCalled();
  await type('Ai vay bạn?', 'Anh Nam');
  await press('Lưu');
  expect(save).toHaveBeenLastCalledWith(
    expect.objectContaining({
      name: 'Anh Nam',
      kind: 'lent',
      amount: '500000',
    }),
  );
  await press('Đi vay');
  await press('Lưu');
  expect(save).toHaveBeenLastCalledWith(
    expect.objectContaining({ kind: 'debt' }),
  );
  const drafts = save.mock.calls.map(([draft]) => draft);
  expect(
    drafts.map(
      draft =>
        validate(saveDebt(initial, draft)).wallets.find(w => w.kind)!.opening,
    ),
  ).toEqual([500000, -500000]);
});
