import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider, Text, TouchableRipple } from 'react-native-paper';
import Help from '../src/features/help/screens/Help';
import { lightTheme } from '../src/theme';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

test('mỗi lần mở một hướng dẫn', async () => {
  let view!: ReactTestRenderer;
  await act(async () => {
    view = create(
      <PaperProvider theme={lightTheme}>
        <Help back={() => {}} />
      </PaperProvider>,
    );
  });
  const words = () =>
    view.root.findAllByType(Text).map(x => x.props.children as string);
  const press = (title: string) =>
    act(async () =>
      view.root
        .findAllByType(TouchableRipple)
        .find(x => x.findAllByType(Text).some(t => t.props.children === title))!
        .props.onPress(),
    );
  expect(words()).toContain('Ghi giao dịch');
  await press('Sao lưu dữ liệu');
  expect(words()).toContain('Dữ liệu & sao lưu');
  expect(words()).not.toContain('Ghi giao dịch');
  await press('Sao lưu dữ liệu');
  expect(words()).not.toContain('Dữ liệu & sao lưu');
  await act(async () => view.unmount());
});
