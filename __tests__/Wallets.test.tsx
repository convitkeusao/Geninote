import React from 'react';
import { TextInput } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Data, balance, initial, validate } from '../src/utils';
import OverlayHost from '../src/components/common/overlays/OverlayHost';
import { lightTheme, ThemeProvider } from '../src/theme';
import TransferScreen from '../src/screens/wallets/TransferScreen';
import { WalletFormScreen } from '../src/screens/wallets/WalletFormScreen';
import { WalletListScreen } from '../src/screens/wallets/WalletListScreen';
import { Text } from '../src/components/common';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const nothing = () => {};
const data: Data = {
  ...initial,
  ready: true,
  wallets: [
    { ...initial.wallets[0], opening: 900000 },
    {
      ...initial.wallets[0],
      id: 'bank',
      name: 'Vietcombank',
      type: 'Tiền online',
      color: '#2E5FA3',
      opening: 100000,
    },
  ],
};
let view: ReactTestRenderer;
const show = (page: React.ReactElement) =>
  act(() => {
    view = create(<ThemeProvider theme={lightTheme}>{page}</ThemeProvider>);
  });
afterEach(() => act(() => view.unmount()));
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
            x.props.title === label ||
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

test('Tài khoản cộng tổng, không tính khoản nợ', () => {
  show(
    <WalletListScreen
      d={{
        ...data,
        wallets: [
          ...data.wallets,
          {
            ...initial.wallets[0],
            id: 'x',
            name: 'Nam',
            kind: 'lent',
            opening: 5000,
          },
        ],
      }}
      back={nothing}
      edit={nothing}
    />,
  );
  expect(words()).toContain('1.000.000 đ');
  expect(words()).not.toContain('Nam');
});

test('sửa số dư: giao dịch giữ nguyên, kể cả khi đã thu nhiều hơn số mới', () => {
  const earned: Data = {
    ...data,
    entries: [
      {
        id: 'e',
        wallet: 'cash',
        kind: 'income',
        amount: 5000000,
        category: 'salary',
        note: '',
        date: '2026-12-20',
      },
    ],
  };
  const save = jest.fn();
  show(
    <WalletFormScreen
      d={earned}
      wallet={earned.wallets[0]}
      back={nothing}
      save={save}
    />,
  );
  const amount = view.root.findByType(TextInput);
  expect(amount.props.value).toBe('5.900.000');
  type('Số dư hiện tại', '2.000.000');
  press('Lưu');
  const saved: Data = validate(save.mock.calls[0][0]);
  expect(balance(saved, saved.wallets[0])).toBe(2000000);
  expect(saved.entries).toEqual(earned.entries);
  expect(saved.wallets[0].name).toBe('Tiền mặt');
});

test('trả nợ: chọn được tài khoản trả, không trả quá số dư', () => {
  const save = jest.fn();
  const owing: Data = {
    ...data,
    wallets: [
      ...data.wallets,
      {
        ...initial.wallets[0],
        id: 'h',
        name: 'Hùng',
        kind: 'debt',
        opening: -500000,
      },
    ],
  };
  show(
    <>
      <TransferScreen data={owing} target="h" back={nothing} save={save} />
      <OverlayHost />
    </>,
  );
  expect(words()).toContain('Trả nợ');
  press('Từ, Tiền mặt');
  act(() =>
    view.root
      .findAll(
        x =>
          typeof x.props.onPress === 'function' &&
          x.props.label === 'Vietcombank',
      )[0]
      .props.onPress(),
  );
  type('Số tiền', '600.000');
  press('Lưu');
  expect(JSON.stringify(view.toJSON())).toContain(
    'Bạn chỉ còn nợ Hùng 500.000 đ',
  );
  type('Số tiền', '200.000');
  press('Lưu');
  expect(save).not.toHaveBeenCalled();
  expect(JSON.stringify(view.toJSON())).toContain('Không đủ số dư');
  type('Số tiền', '100.000');
  press('Lưu');
  const [out, into] = save.mock.calls[0][0].entries;
  expect([out.wallet, into.wallet, out.amount]).toEqual(['bank', 'h', 100000]);
  expect(save.mock.calls[0][1]).toBe('Đã trả nợ');
});
