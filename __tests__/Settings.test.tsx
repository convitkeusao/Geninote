import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider, Text } from 'react-native-paper';
import { Profile, Settings } from '../src/features/profile';
import { lightTheme } from '../src/theme';

const go = jest.fn();
let view: ReactTestRenderer;
const show = (page: React.ReactElement) =>
  act(() => {
    view = create(<PaperProvider theme={lightTheme}>{page}</PaperProvider>);
  });
afterEach(() => act(() => view.unmount()));
const words = () =>
  view.root.findAllByType(Text).map(x => [x.props.children].flat().join(''));
const press = (label: string) =>
  act(() =>
    view.root
      .findAll(
        x => x.props.accessibilityLabel === label && !!x.props.onPress,
      )[0]
      .props.onPress(),
  );

test('Cá nhân mở Cài đặt bằng icon trên tiêu đề', () => {
  show(<Profile days={0} wallets="1 ví · 0 đ" go={go} />);
  expect(words()).not.toContain('Giao diện');
  press('Cài đặt');
  expect(go).toHaveBeenCalledWith('Cài đặt');
});

test('Cài đặt có đủ bốn mục; máy không dùng được PIN thì ẩn mục đó', () => {
  const page = (pin?: { on: boolean; toggle: () => void }) => (
    <Settings
      theme="Tối"
      chooseTheme={() => {}}
      pin={pin}
      backup="Sao lưu 23/12"
      go={go}
      back={() => {}}
    />
  );
  show(page({ on: false, toggle: () => {} }));
  for (const title of [
    'Giao diện',
    'Khóa bằng mã PIN',
    'Dữ liệu & sao lưu',
    'Trợ giúp & giới thiệu',
  ])
    expect(words()).toContain(title);
  press('Dữ liệu & sao lưu');
  expect(go).toHaveBeenCalledWith('Dữ liệu');
  act(() => view.unmount());
  show(page());
  expect(words()).not.toContain('Khóa bằng mã PIN');
});
