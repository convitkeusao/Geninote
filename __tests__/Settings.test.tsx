import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import SettingsScreen from '../src/screens/profile/SettingsScreen';
import { lightTheme, ThemeProvider } from '../src/theme';
import { Text } from '../src/components/common';

let view: ReactTestRenderer;
const show = (page: React.ReactElement) =>
  act(() => {
    view = create(<ThemeProvider theme={lightTheme}>{page}</ThemeProvider>);
  });
afterEach(() => act(() => view.unmount()));
const words = () =>
  view.root.findAllByType(Text).map(x =>
    [x.props.children]
      .flat()
      .map(c => c?.props?.children ?? c)
      .join(''),
  );

test('Cài đặt có đủ hai mục và số phiên bản; máy không dùng được PIN thì ẩn mục đó', () => {
  const page = (pin?: { on: boolean; toggle: () => void }) => (
    <SettingsScreen
      theme="Tối"
      chooseTheme={() => {}}
      pin={pin}
      back={() => {}}
    />
  );
  show(page({ on: false, toggle: () => {} }));
  for (const title of ['Giao diện', 'Khóa bằng mã PIN', 'Phiên bản 1.1.1'])
    expect(words()).toContain(title);
  act(() => view.unmount());
  show(page());
  expect(words()).not.toContain('Khóa bằng mã PIN');
});
