import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider, Text } from 'react-native-paper';
import { Settings } from '../src/features/profile';
import { lightTheme } from '../src/theme';

let view: ReactTestRenderer;
const show = (page: React.ReactElement) =>
  act(() => {
    view = create(<PaperProvider theme={lightTheme}>{page}</PaperProvider>);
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
    <Settings theme="Tối" chooseTheme={() => {}} pin={pin} back={() => {}} />
  );
  show(page({ on: false, toggle: () => {} }));
  for (const title of ['Giao diện', 'Khóa bằng mã PIN', 'Phiên bản 1.0'])
    expect(words()).toContain(title);
  act(() => view.unmount());
  show(page());
  expect(words()).not.toContain('Khóa bằng mã PIN');
});
