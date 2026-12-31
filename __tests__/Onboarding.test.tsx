import React from 'react';
import { TextInput } from 'react-native';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { createEntryDraft, setupWallets } from '../src/utils/financeData';
import { Entry, day, initial, validate } from '../src/utils';
import { TransactionFormScreen } from '../src/screens/transactions/TransactionFormScreen';
import { newDebt } from '../src/screens/debts/DebtFormScreen';
import { saveDebt } from '../src/utils/debts';
import { WalletSetupScreen } from '../src/screens/onboarding/WalletSetupScreen';
import { lightTheme, ThemeProvider } from '../src/theme';
import { Button, PressableBase } from '../src/components/common';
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
    tree = create(<ThemeProvider theme={lightTheme}>{node}</ThemeProvider>);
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
      .find(x => x.props.title === label);
    const target =
      button ??
      tree.root
        .findAllByType(PressableBase)
        .filter(x => x.props.onPress)
        .find(
          x =>
            x.props.accessibilityLabel === label ||
            JSON.stringify(texts(x)).includes(`"${label}"`),
        )!;
    target.props.onPress();
  });
const texts = (node: { children: any[] }): string[] =>
  node.children.flatMap(x => (typeof x === 'string' ? [x] : texts(x)));

test('thiết lập tài khoản: giữ đúng số tiền, dữ liệu hợp lệ', async () => {
  const wallets = setupWallets(initial, '500000', '70000');
  expect(wallets.map(w => [w.name, w.opening])).toEqual([
    ['Tiền mặt', 500000],
    ['Tiền điện tử', 70000],
  ]);
  validate({ ...initial, wallets });
  expect(setupWallets(initial, '500000', '')).toHaveLength(2);

  const done = jest.fn();
  await show(
    <WalletSetupScreen
      cash="500000"
      setCash={jest.fn()}
      online="70000"
      setOnline={jest.fn()}
      done={done}
    />,
  );
  expect(texts(tree.root)).toContain('570.000 ');
  await press('Hoàn tất');
  expect(done).toHaveBeenCalledTimes(1);
});

test('ghi giao dịch: bắt nhập số tiền rồi lưu đúng', async () => {
  const save = jest.fn();
  await show(
    <TransactionFormScreen d={initial} save={save} back={jest.fn()} />,
  );
  const greyedOut = () =>
    tree.root.findAll(x => x.props.title === 'Lưu' && !!x.props.onPress)[0]
      .props.off;
  expect(greyedOut()).toBe(true);
  await press('Lưu');
  expect(save).not.toHaveBeenCalled();
  await type('Số tiền', '45.000');
  expect(greyedOut()).toBe(false);
  await type('Ghi chú', ' Phở ');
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
  for (const gone of ['Khoản thu', 'Lặp lại', 'Hóa đơn '])
    expect(texts(tree.root)).not.toContain(gone);
});

test('chọn nhanh số tiền: mức có sẵn và gợi ý theo số vừa gõ', async () => {
  const save = jest.fn();
  await show(
    <TransactionFormScreen d={initial} save={save} back={jest.fn()} />,
  );
  expect(texts(tree.root)).toEqual(
    expect.arrayContaining(['20k', '50k', '100k', '200k']),
  );
  await type('Số tiền', '45');
  expect(texts(tree.root)).toEqual(
    expect.arrayContaining(['45k', '450k', '4,5 tr']),
  );
  await press('45k');
  await press('Lưu');
  expect(save).toHaveBeenCalledWith(expect.objectContaining({ amount: 45000 }));
});

test('ghi khoản thu: có danh mục thu, không cần "Xem thêm"', async () => {
  const save = jest.fn();
  await show(
    <TransactionFormScreen
      d={initial}
      entry={createEntryDraft(initial, 'income').item}
      save={save}
      back={jest.fn()}
    />,
  );
  expect(texts(tree.root)).toEqual(
    expect.arrayContaining(['Ghi khoản thu', 'Lương', 'Thu khác']),
  );
  expect(texts(tree.root)).not.toContain('Xem thêm');
  await type('Số tiền', '8.000.000');
  await press('Quà tặng');
  await press('Lưu');
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({
      kind: 'income',
      amount: 8000000,
      category: 'allowance_gift',
    }),
  );
});

test('cùng một form để sửa: giữ mã, tệp và dữ liệu cũ', async () => {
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
    <TransactionFormScreen
      d={{ ...initial, entries: [old] }}
      entry={old}
      save={save}
      back={back}
    />,
  );
  const seen = texts(tree.root);
  expect(seen).toContain('Sửa khoản chi');
  expect(seen).not.toContain('Lặp lại');
  expect(seen).toContain('Gia đình');
  expect(seen).not.toContain('Sức khỏe');
  await press('Lưu');
  expect(save).toHaveBeenLastCalledWith(old);
  await type('Số tiền', '95.000');
  await press('Xem thêm');
  await press('Học tập');
  await press('Lưu');
  expect(save).toHaveBeenLastCalledWith({
    ...old,
    amount: 95000,
    category: 'education',
  });
});

test('giao dịch của mục tiêu cũ không đổi được loại', async () => {
  const moved = { ...createEntryDraft(initial, 'expense').item };
  Object.assign(moved, { kind: 'deposit', category: 'deposit', amount: 5000 });
  const save = jest.fn();
  await show(
    <TransactionFormScreen
      d={initial}
      entry={moved}
      save={save}
      back={jest.fn()}
    />,
  );
  expect(texts(tree.root)).not.toContain('Danh mục');
  await press('Lưu');
  expect(save.mock.calls[0][0]).toMatchObject({
    kind: 'deposit',
    category: 'deposit',
  });
});

test('sổ nợ: cho vay là số dương, đi vay là số âm', () => {
  const opening = (kind: 'lent' | 'debt') =>
    validate(
      saveDebt(initial, {
        ...newDebt(kind),
        name: 'Anh Nam',
        amount: '500000',
      }),
    ).wallets.find(w => w.kind)!.opening;
  expect(opening('lent')).toBe(500000);
  expect(opening('debt')).toBe(-500000);
});
