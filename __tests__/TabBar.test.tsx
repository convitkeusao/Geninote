import React from 'react';
import { StyleSheet, View } from 'react-native';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AddMenu } from '../src/navigation/AddMenu';
import TabBar from '../src/navigation/TabBar';
import { Text, PressableBase } from '../src/components/common';

jest.mock(
  '../src/components/common/icons/icons',
  () => new Proxy({}, { get: () => () => null }),
);
let mockWidth = 400;
afterEach(() => {
  mockWidth = 400;
});
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  default: () => ({ width: mockWidth, height: 800, scale: 1, fontScale: 1 }),
}));

async function render(node: React.ReactElement) {
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 400, height: 800 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        {node}
      </SafeAreaProvider>,
    );
  });
  return tree;
}

test('mỗi mục trong menu ghi mở đúng chỗ', async () => {
  const add = jest.fn();
  const debt = jest.fn();
  const setOpen = jest.fn();
  const tree = await render(
    <AddMenu open setOpen={setOpen} add={add} debt={debt} />,
  );
  const items = tree.root
    .findAllByType(PressableBase)
    .filter(x => x.findAllByType(Text).length === 1);
  const tap = (label: string) =>
    items
      .find(x => x.findByType(Text).props.children === label)!
      .props.onPress();
  expect(items.map(x => x.findByType(Text).props.children)).toEqual([
    'Ghi khoản chi',
    'Ghi khoản thu',
    'Ghi đi vay',
    'Ghi cho vay',
  ]);
  tap('Ghi khoản chi');
  tap('Ghi khoản thu');
  tap('Ghi đi vay');
  tap('Ghi cho vay');
  expect(add.mock.calls).toEqual([['expense'], ['income']]);
  expect(debt.mock.calls).toEqual([['debt'], ['lent']]);
  expect(setOpen.mock.calls).toEqual(Array(4).fill([false]));
  await act(async () => tree.unmount());
});

test('thanh điều hướng chọn đúng trang', async () => {
  const select = jest.fn();
  const tree = await render(
    <TabBar active={0} select={select} menu={jest.fn()} go={jest.fn()} />,
  );
  const tabs = tree.root.findAllByType(PressableBase);
  for (const tab of tabs) {
    const pill = tab
      .findAllByType(View)
      .find(x => StyleSheet.flatten(x.props.style)?.borderRadius === 16)!;
    expect(pill.props.collapsable).toBe(false);
  }
  expect(tabs.map(x => x.props.accessibilityState.selected)).toEqual([
    true,
    false,
    false,
  ]);
  expect(tabs.map(x => x.findByType(Text).props.children)).toEqual([
    'Tổng quan',
    'Giao dịch',
    'Báo cáo',
  ]);
  tabs[2].props.onPress();
  expect(select).toHaveBeenCalledWith(2);
  await act(async () => tree.unmount());
});

test('màn vừa có nút menu trên thanh bên trái', async () => {
  mockWidth = 768;
  const menu = jest.fn();
  const tree = await render(
    <TabBar active={0} select={jest.fn()} menu={menu} go={jest.fn()} />,
  );
  tree.root
    .findAllByType(PressableBase)
    .find(x => x.props.accessibilityLabel === 'Mở menu')!
    .props.onPress();
  expect(menu).toHaveBeenCalledTimes(1);
  await act(async () => tree.unmount());
});

test('màn rộng có sẵn mọi trang của menu', async () => {
  mockWidth = 1280;
  const go = jest.fn();
  const tree = await render(
    <TabBar active={1} select={jest.fn()} menu={jest.fn()} go={go} />,
  );
  const rows = tree.root.findAllByType(PressableBase);
  expect(rows.map(x => x.props.accessibilityLabel)).toEqual([
    'Tổng quan',
    'Giao dịch',
    'Báo cáo',
    'Ngân sách',
    'Tài khoản',
    'Sao kê',
    'Sổ nợ',
    'Mục tiêu tiết kiệm',
    'Cài đặt',
  ]);
  rows[7].props.onPress();
  expect(go).toHaveBeenCalledWith('Mục tiêu');
  await act(async () => tree.unmount());
});
