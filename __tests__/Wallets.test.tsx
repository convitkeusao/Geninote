import React from 'react';
import { TextInput } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider, Text } from 'react-native-paper';
import { transferBetweenWallets } from '../src/domain/finance';
import { Data, day, initial } from '../src/domain/domain';
import { lightTheme } from '../src/theme';
import Transfer from '../src/features/wallets/screens/Transfer';
import { TransferHistory } from '../src/features/wallets/screens/TransferHistory';
import { WalletDetail } from '../src/features/wallets/screens/WalletDetail';
import { WalletForm } from '../src/features/wallets/screens/WalletForm';
import { Wallets } from '../src/features/wallets/screens/Wallets';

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
    view = create(<PaperProvider theme={lightTheme}>{page}</PaperProvider>);
  });
afterEach(() => act(() => view.unmount()));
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

test('Ví của tôi cộng tổng và đếm ví thường', () => {
  show(
    <Wallets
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
      history={nothing}
      transfer={nothing}
      open={nothing}
      add={nothing}
    />,
  );
  expect(words()).toContain('1.000.000 đ');
  expect(words()).toContain('2 ví');
  expect(words()).not.toContain('Nam');
});

test('tạo ví lưu loại, màu và số dư', () => {
  const save = jest.fn();
  show(<WalletForm d={data} back={nothing} save={save} />);
  type('Tên ví', ' Quỹ du lịch ');
  type('Số dư ban đầu', '50.000');
  press('Du lịch');
  press('Vàng');
  press('Tạo ví');
  expect(save.mock.calls[0][0].wallets[2]).toMatchObject({
    name: 'Quỹ du lịch',
    opening: 50000,
    type: 'Du lịch',
    color: '#FFDEA6',
  });
});

test('sửa tiền mặt giữ nguyên tên và loại', () => {
  const save = jest.fn();
  show(
    <WalletForm d={data} wallet={data.wallets[0]} back={nothing} save={save} />,
  );
  press('Lưu');
  expect(save.mock.calls[0][0].wallets[0]).toMatchObject({
    id: 'cash',
    name: 'Tiền mặt',
    type: 'Tiền mặt',
    opening: 900000,
  });
});

test('chuyển tiền: đổi chiều và chuyển tất cả', () => {
  const save = jest.fn();
  show(<Transfer data={data} back={nothing} save={save} />);
  press('Đổi chiều');
  press('Tất cả');
  // 100k is a preset too, and the same amount.
  press('Chuyển 100.000 đ');
  const [out, into] = save.mock.calls[0][0].entries;
  expect([out.wallet, into.wallet, out.amount]).toEqual([
    'bank',
    'cash',
    100000,
  ]);
});

test('lịch sử chuyển tiền lọc theo tháng', () => {
  const moved = transferBetweenWallets(
    data,
    'cash',
    'bank',
    1000,
    'Nạp ví',
    '2026-01-05',
  );
  const page = (month: string) => (
    <TransferHistory
      d={moved}
      today={day()}
      back={nothing}
      filter={{ month, wallet: '' }}
      setFilter={nothing}
      open={nothing}
    />
  );
  show(page('2026-01'));
  expect(words()).toContain('Nạp ví');
  show(page('2026-02'));
  expect(words()).not.toContain('Nạp ví');
});

test('Chi tiết ví liệt kê cả tiền chuyển đi và số dư ban đầu', () => {
  const moved = transferBetweenWallets(
    data,
    'cash',
    'bank',
    200000,
    '',
    '2026-12-20',
  );
  const openEntry = jest.fn();
  show(
    <WalletDetail
      d={moved}
      wallet={moved.wallets[0]}
      entries={moved.entries.filter(e => e.wallet === 'cash')}
      whole
      today="2026-12-22"
      back={nothing}
      edit={nothing}
      transfer={nothing}
      openEntry={openEntry}
    />,
  );
  expect(words()).toContain('700.000 đ');
  expect(words()).toContain('Chuyển đến Vietcombank');
  expect(words()).toContain('−200.000 đ');
  expect(words()).toContain('Số dư ban đầu');
  expect(words()).toContain('900.000 đ');
});
