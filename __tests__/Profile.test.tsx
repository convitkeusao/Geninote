import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import ProfileScreen from '../src/screens/profile/ProfileScreen';
import { lightTheme, ThemeProvider } from '../src/theme';
import { Text } from '../src/components/common';

const google = {
  account: 'minhanh@example.com' as string | null,
  detail: 'Lần gần nhất: Hôm nay, 09:30',
  busy: false,
  connect: jest.fn(),
  backup: jest.fn(),
  backups: jest.fn(),
  disconnect: jest.fn(),
};
let view: ReactTestRenderer;
const show = (
  linked: typeof google | undefined,
  name?: string,
  photos = false,
) =>
  act(() => {
    view = create(
      <ThemeProvider theme={lightTheme}>
        <ProfileScreen
          google={linked}
          name={name}
          photos={photos}
          back={() => {}}
        />
      </ThemeProvider>,
    );
  });
afterEach(() => {
  act(() => view.unmount());
  jest.clearAllMocks();
});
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
      .findAll(x => !!x.props.onPress)
      .filter(x => x.findAllByType(Text).some(t => t.props.children === label))
      .pop()!
      .props.onPress(),
  );

test('đã liên kết: tên, email, lần sao lưu và ba nút đúng việc', () => {
  show(google, 'Minh Anh');
  expect(words()).toContain('A|Minh Anh|minhanh@example.com');
  expect(words()).toContain('Lần gần nhất: Hôm nay, 09:30');
  expect(words()).not.toContain('Tiếp tục với Google');
  press('Hủy liên kết');
  expect(google.disconnect).toHaveBeenCalledTimes(1);
  press('Các bản sao lưu');
  expect(google.backups).toHaveBeenCalledTimes(1);
  press('Sao lưu ngay');
  expect(google.backup).toHaveBeenCalledTimes(1);
});

test('chưa liên kết: chỉ có nút Google, không có thẻ sao lưu', () => {
  show({ ...google, account: null });
  expect(words()).toContain('Chưa liên kết');
  expect(words()).not.toContain('Sao lưu');
  press('Tiếp tục với Google');
  expect(google.connect).toHaveBeenCalledTimes(1);
});

test('máy không có Google thì nói rõ, không có nút', () => {
  show(undefined);
  expect(words()).toContain('Máy này không dùng được Google Drive');
  expect(words()).not.toContain('Tiếp tục với Google');
});

test('chỉ nhắc tới ảnh khi máy còn ảnh cũ', () => {
  show(google, 'Minh Anh');
  expect(words()).not.toContain('không gồm ảnh');
  act(() => view.unmount());
  show(google, 'Minh Anh', true);
  expect(words()).toContain('không gồm ảnh');
});
