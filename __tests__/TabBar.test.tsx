import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RecordMenu } from '../src/app/navigation/RecordMenu';
import TabBar from '../src/app/navigation/TabBar';
import { Text, Press } from '../src/components';

jest.mock(
  '../src/components/icons/icons',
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
    <RecordMenu open setOpen={setOpen} add={add} debt={debt} />,
  );
  const items = tree.root
    .findAllByType(Press)
    .filter(x => x.findAllByType(Text).length === 1);
  const tap = (label: string) =>
    items
      .find(x => x.findByType(Text).props.children === label)!
      .props.onPress();
  // The one nearest the button first.
  expect(items.map(x => x.findByType(Text).props.children)).toEqual([
    'Ghi khoản chi',
    'Ghi khoản thu',
    'Ghi khoản nợ',
  ]);
  tap('Ghi khoản chi');
  tap('Ghi khoản thu');
  tap('Ghi khoản nợ');
  expect(add.mock.calls).toEqual([['expense'], ['income']]);
  expect(debt).toHaveBeenCalledTimes(1);
  // Every item closes the menu first.
  expect(setOpen.mock.calls).toEqual(Array(3).fill([false]));
  await act(async () => tree.unmount());
});

test('thanh điều hướng chọn đúng trang', async () => {
  const select = jest.fn();
  const tree = await render(
    <TabBar active={0} select={select} menu={jest.fn()} go={jest.fn()} />,
  );
  const tabs = tree.root.findAllByType(Press);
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
    .findAllByType(Press)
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
  const rows = tree.root.findAllByType(Press);
  expect(rows.map(x => x.props.accessibilityLabel)).toEqual([
    'Tổng quan',
    'Giao dịch',
    'Báo cáo',
    'Ngân sách',
    'Tài khoản',
    'Sổ nợ',
    'Mục tiêu tiết kiệm',
    'Cài đặt',
  ]);
  rows[6].props.onPress();
  expect(go).toHaveBeenCalledWith('Mục tiêu');
  await act(async () => tree.unmount());
});
