import React from 'react';
import { TextInput } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider, Text } from 'react-native-paper';
import {
  debtProgress,
  debtStart,
  saveDebt,
  withoutWallet,
} from '../src/features/debts/utils/debts';
import { DebtBook } from '../src/features/debts/screens/DebtBook';
import { DebtDetail } from '../src/features/debts/screens/DebtDetail';
import {
  DebtForm,
  debtDraft,
  newDebt,
} from '../src/features/debts/screens/DebtForm';
import { transferBetweenWallets } from '../src/domain/finance';
import {
  Data,
  balance,
  day,
  initial,
  transactions,
  uid,
  validate,
} from '../src/domain/domain';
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
const debt = (
  id: string,
  name: string,
  opening: number,
  due?: string,
): Data['wallets'][number] => ({
  id,
  name,
  opening,
  due,
  kind: opening < 0 ? 'debt' : 'lent',
  type: opening < 0 ? 'Mình nợ' : 'Họ nợ mình',
  color: '#1F7A4D',
  note: '',
});
const pay = (
  id: string,
  wallet: string,
  kind: 'deposit' | 'withdraw',
  amount: number,
) => ({
  id,
  wallet,
  kind,
  amount,
  date: '2026-12-20',
  category: 'transfer',
  note: '',
});
const data: Data = {
  ...initial,
  ready: true,
  wallets: [
    initial.wallets[0],
    debt('mai', 'Mai', 1000000, '2027-01-10'),
    debt('hung', 'Hùng', 200000, '2026-12-20'),
    debt('nam', 'Anh Nam', 500000, '2026-12-25'),
    debt('lan', 'Chị Lan', -800000),
  ],
  entries: [pay('p1', 'nam', 'deposit', 200000)] as Data['entries'],
};
let view: ReactTestRenderer;
const show = (page: React.ReactElement) =>
  act(() => {
    view = create(<PaperProvider theme={lightTheme}>{page}</PaperProvider>);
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
  act(async () =>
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
const book = (d: Data, side: 'lent' | 'debt' = 'lent') => (
  <DebtBook
    data={d}
    today={today}
    side={side}
    setSide={nothing}
    back={nothing}
    open={nothing}
    add={nothing}
  />
);

test('sổ nợ: tổng, quá hạn đứng đầu, gần hạn đứng trước', () => {
  show(book(data));
  const text = words();
  expect(text).toContain('1.500.000');
  expect(text).toContain('Quá hạn 2 ngày');
  expect(text).toContain('25/12 · còn 3 ngày');
  expect(text.indexOf('Hùng')).toBeLessThan(text.indexOf('Anh Nam'));
  expect(text.indexOf('Anh Nam')).toBeLessThan(text.indexOf('Mai'));
});

test('sổ nợ trống có lời mời ghi', () => {
  show(book(initial, 'debt'));
  expect(words()).toContain('Bạn không nợ ai');
  expect(words()).not.toContain('Còn nợ');
});

test('chi tiết: còn nợ, tiến độ, lịch sử; mình nợ thì không có nút nhắc', () => {
  const detail = (id: string) => (
    <DebtDetail
      data={data}
      wallet={data.wallets.find(w => w.id === id)!}
      today={today}
      back={nothing}
      edit={nothing}
      remove={nothing}
      repay={nothing}
      setDue={nothing}
      openEntry={nothing}
    />
  );
  show(detail('nam'));
  expect(words()).toMatch(/Họ còn nợ\|300\.000/);
  expect(words()).toMatch(/Đã trả 200\.000 \/ 500\.000/);
  expect(words()).toContain('Trả một phần');
  expect(words()).toContain('Nhắc nợ');
  act(() => view.unmount());
  show(detail('lan'));
  expect(words()).toMatch(/Mình còn nợ\|800\.000/);
  expect(words()).not.toContain('Nhắc nợ');
});

test('vay thêm làm tăng tổng, trả thì tăng phần đã trả ở cả hai chiều', () => {
  const d = {
    ...data,
    entries: [
      pay('a', 'nam', 'withdraw', 100000),
      pay('b', 'nam', 'deposit', 50000),
      pay('c', 'lan', 'withdraw', 300000),
      pay('d', 'lan', 'deposit', 200000),
    ] as Data['entries'],
  };
  expect(debtProgress(d, d.wallets[3])).toEqual({ paid: 50000, total: 600000 });
  expect(debtProgress(d, d.wallets[4])).toEqual({
    paid: 300000,
    total: 1000000,
  });
});

test('thêm khoản nợ, rồi sửa lại', async () => {
  const done = jest.fn();
  show(
    <DebtForm
      title="Thêm khoản nợ"
      data={initial}
      start={newDebt('lent')}
      back={nothing}
      done={done}
    />,
  );
  await press('Lưu');
  expect(done).not.toHaveBeenCalled();
  type('Số tiền', '500.000');
  type('Tên', 'Anh Nam');
  await press('Mình nợ');
  await press('Lưu');
  const draft = { ...done.mock.calls[0][0], due: '2026-12-25' };
  const saved = validate(saveDebt(initial, draft));
  const wallet = saved.wallets[1];
  expect(wallet).toMatchObject({ kind: 'debt', opening: -500000 });
  const edited = saveDebt(saved, { ...draft, due: '' }, wallet);
  expect(edited.wallets).toHaveLength(2);
  expect(edited.wallets[1]).toMatchObject({ id: wallet.id, due: undefined });
});

test('cho vay và đi vay đi qua tài khoản, thu trả xong thì số dư như cũ', () => {
  const start: Data = {
    ...initial,
    wallets: [{ ...initial.wallets[0], opening: 1_000_000 }],
  };
  const cash = (d: Data) => balance(d, d.wallets.find(w => w.id === 'cash')!);
  const nam = { name: 'Nam', amount: '700000' };
  for (const [kind, held] of [
    ['lent', 300_000],
    ['debt', 1_700_000],
  ] as const) {
    const made = validate(
      saveDebt(start, { ...newDebt(kind, 'cash'), ...nam }),
    );
    const w = made.wallets[1];
    expect(cash(made)).toBe(held);
    expect(debtProgress(made, w)).toEqual({ paid: 0, total: 700_000 });
    // Money moved is neither earned nor spent.
    expect(transactions(made)).toEqual([]);
    const ends: [string, string] =
      kind === 'lent' ? [w.id, 'cash'] : ['cash', w.id];
    const paid = transferBetweenWallets(made, ...ends, 700_000, '');
    expect([cash(paid), balance(paid, paid.wallets[1])]).toEqual([
      1_000_000, 0,
    ]);
    // Changing the amount changes the first entry, it does not add one.
    const draft = debtDraft(made, w);
    expect(draft).toMatchObject({ amount: '700000', account: 'cash' });
    const less = validate(saveDebt(made, { ...draft, amount: '200000' }, w));
    expect(less.entries).toHaveLength(2);
    expect(cash(less)).toBe(kind === 'lent' ? 800_000 : 1_200_000);
    // An old debt leaves the account alone, and so does deleting one.
    const old = validate(saveDebt(made, { ...draft, account: '' }, w));
    expect([cash(old), old.entries.length]).toEqual([1_000_000, 0]);
    expect(withoutWallet(made, w.id)).toEqual(start);
  }
  // No more than there is.
  expect(() =>
    validate(
      saveDebt(start, {
        ...newDebt('lent', 'cash'),
        ...nam,
        amount: '2000000',
      }),
    ),
  ).toThrow('không đủ tiền');
});

test('ngày ghi nợ lấy từ mã, mã lạ thì để trống', () => {
  expect(debtStart(debt(uid(), 'A', 1))).toBe(day());
  expect(debtStart(debt('nam', 'A', 1))).toBeUndefined();
});
