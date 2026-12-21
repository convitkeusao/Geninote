import React from 'react';
import { TextInput } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider, Text } from 'react-native-paper';
import { EditProfile } from '../src/features/profile/screens/Profile';
import { lightTheme } from '../src/theme';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const save = jest.fn();
const connect = jest.fn();
const disconnect = jest.fn();
let view: ReactTestRenderer;
const google = {
  account: null as string | null,
  detail: 'sao lưu 22/12',
  expired: false,
  busy: false,
  connect,
  disconnect,
};
const show = (state?: typeof google) =>
  act(async () => {
    view = create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 412, height: 917 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <PaperProvider theme={lightTheme}>
          <EditProfile
            name="Nguyễn Quốc Việt"
            changeCover={() => {}}
            google={state}
            back={() => {}}
            save={save}
          />
        </PaperProvider>
      </SafeAreaProvider>,
    );
  });
afterEach(async () => {
  await act(async () => view.unmount());
  jest.clearAllMocks();
});
const words = () =>
  view.root
    .findAllByType(Text)
    .map(x => [x.props.children].flat().join(''))
    .join('|');
const press = (label: string) =>
  act(async () =>
    view.root
      .findAll(x => !!x.props.onPress)
      .filter(x => x.findAllByType(Text).some(t => t.props.children === label))
      .pop()!
      .props.onPress(),
  );

test('chưa liên kết: đăng nhập Google, lưu tên đã bỏ khoảng trắng', async () => {
  await show(google);
  expect(words()).toContain('V|');
  expect(words()).toContain(
    'Chưa liên kết Google|Dữ liệu chỉ lưu trên máy này',
  );
  await press('Tiếp tục với Google');
  expect(connect).toHaveBeenCalledTimes(1);
  await act(async () =>
    view.root.findByType(TextInput).props.onChangeText(' Minh An '),
  );
  await press('Lưu hồ sơ');
  expect(save).toHaveBeenCalledWith('Minh An');
});

test('đã liên kết: hiện tài khoản và nút hủy', async () => {
  await show({ ...google, account: 'an@example.com' });
  expect(words()).toContain('an@example.com|Đã liên kết · sao lưu 22/12');
  expect(words()).not.toContain('Tiếp tục với Google');
  await press('Hủy liên kết');
  expect(disconnect).toHaveBeenCalledTimes(1);
});

test('quyền hết hạn thì mời đăng nhập lại, không có Google thì ẩn mục', async () => {
  await show({ ...google, account: 'an@example.com', expired: true });
  expect(words()).toContain('Cần đăng nhập lại');
  expect(words()).toContain('Tiếp tục với Google');
  await act(async () => view.unmount());
  await show(undefined);
  expect(words()).not.toContain('Tài khoản');
});
