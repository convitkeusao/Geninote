import React from 'react';
import { TextInput } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider, Text } from 'react-native-paper';
import {
  debtProgress,
  debtReminders,
  debtStart,
  saveDebt,
  setReminder,
} from '../src/features/debts/utils/debts';
import { DebtBook } from '../src/features/debts/screens/Debts';
import { DebtDetail } from '../src/features/debts/screens/DebtDetail';
import { DebtForm, newDebt } from '../src/features/debts/screens/DebtForm';
import { Data, day, initial, uid, validate } from '../src/domain/domain';
import NoteImport from '../src/features/debts/screens/NoteImport';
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
    .map(x => [x.props.children].flat().join(''))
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
    paste={nothing}
  />
);

test('sổ nợ: tổng, quá hạn đứng riêng và phần đã trả', () => {
  show(book(data));
  const text = words();
  expect(text).toContain('1.500.000');
  expect(text).toContain('3 người · 1 khoản quá hạn');
  expect(text).toContain('Quá hạn 2 ngày (20/12)');
  expect(text).toContain('Hạn 25/12 · còn 3 ngày');
  expect(text).toContain('đã trả 200k/500k');
  expect(text.indexOf('Hùng')).toBeLessThan(text.indexOf('Sắp đến hạn'));
  expect(text.indexOf('Anh Nam')).toBeLessThan(text.indexOf('Mai'));
});

test('sổ nợ trống có lời mời ghi', () => {
  show(book(initial, 'debt'));
  expect(words()).toContain('Bạn không nợ ai');
  expect(words()).not.toContain('Tổng');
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
      remind
      setRemind={nothing}
      openEntry={nothing}
    />
  );
  show(detail('nam'));
  expect(words()).toMatch(/Còn nợ 300\.000/);
  expect(words()).toMatch(/Đã trả 200\.000 \/ 500\.000/);
  expect(words()).toContain('Trả một phần');
  expect(words()).toContain('Nhắc nợ');
  act(() => view.unmount());
  show(detail('lan'));
  expect(words()).toMatch(/Còn nợ 800\.000/);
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

test('thêm khoản nợ, sửa lại và tắt nhắc', async () => {
  const done = jest.fn();
  show(
    <DebtForm
      title="Thêm khoản nợ"
      start={newDebt('lent')}
      back={nothing}
      done={done}
    />,
  );
  await press('Lưu');
  expect(done).not.toHaveBeenCalled();
  type('Số tiền', '500.000');
  type('Ai vay bạn?', 'Anh Nam');
  await press('Mình nợ');
  await press('Lưu');
  const draft = { ...done.mock.calls[0][0], due: '2026-12-25' };
  const saved = validate(saveDebt(initial, draft));
  const wallet = saved.wallets[1];
  expect(wallet).toMatchObject({ kind: 'debt', opening: -500000 });
  const now = new Date(2026, 11, 22, 12).getTime();
  expect(debtReminders(saved, now)).toHaveLength(2);
  const quiet = validate(setReminder(saved, wallet.id, false));
  expect(debtReminders(quiet, now)).toEqual([]);
  const edited = saveDebt(quiet, { ...draft, due: '', remind: true }, wallet);
  expect(edited.wallets).toHaveLength(2);
  expect(edited.wallets[1]).toMatchObject({ id: wallet.id, due: undefined });
  expect(edited.silent).toEqual([]);
});

test('ngày ghi nợ lấy từ mã, mã lạ thì để trống', () => {
  expect(debtStart(debt(uid(), 'A', 1))).toBe(day());
  expect(debtStart(debt('nam', 'A', 1))).toBeUndefined();
});

test('dán danh sách: dòng đoán thì không chọn sẵn, chỉ lưu dòng đã chọn', async () => {
  const save = jest.fn();
  show(
    <NoteImport
      data={initial}
      start="lent"
      back={nothing}
      onBack={nothing}
      save={save}
    />,
  );
  type('Nội dung sổ nợ', 'Tí nợ 200k hẹn 25/12\nTèo nợ 5k');
  await press('Tách khoản nợ');
  expect(words()).toContain('Đã tách được 2 khoản');
  expect(words()).toContain('Họ nợ mình · chưa rõ hạn');
  await press('Lưu 1 khoản');
  expect(save.mock.calls[0][1]).toBe(1);
  expect(save.mock.calls[0][0].wallets.map((w: any) => w.name)).toEqual([
    initial.wallets[0].name,
    'Tí',
  ]);
  await press('Sửa Tèo');
  type('Số tiền', '50.000');
  await press('Xong');
  await press('Lưu 2 khoản');
  expect(save.mock.calls[1][0].wallets[2]).toMatchObject({ opening: 50000 });
});
