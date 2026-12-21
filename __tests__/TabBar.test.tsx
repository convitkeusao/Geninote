import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { Text, TouchableRipple } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TabBar, { RecordMenu } from '../src/app/navigation/TabBar';

jest.mock(
  '../src/components/icons/icons',
  () => new Proxy({}, { get: () => () => null }),
);
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  default: () => ({ width: 400, height: 800, scale: 1, fontScale: 1 }),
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
  const record = jest.fn();
  const debt = jest.fn();
  const receipt = jest.fn();
  const transfer = jest.fn();
  const setOpen = jest.fn();
  const tree = await render(
    <RecordMenu
      open
      setOpen={setOpen}
      add={add}
      record={record}
      transfer={transfer}
      debt={debt}
      receipt={receipt}
    />,
  );
  const items = tree.root
    .findAllByType(TouchableRipple)
    .filter(x => x.findAllByType(Text).length === 1);
  const tap = (label: string) =>
    items
      .find(x => x.findByType(Text).props.children === label)!
      .props.onPress();
  tap('Ghi giao dịch');
  tap('Nói để ghi');
  tap('Ghi khoản nợ');
  tap('Chụp hóa đơn');
  tap('Chuyển tiền giữa các ví');
  for (const run of [add, record, debt, receipt, transfer])
    expect(run).toHaveBeenCalledTimes(1);
  // Every item closes the menu first.
  expect(setOpen.mock.calls).toEqual(Array(5).fill([false]));
  await act(async () => tree.unmount());
});

test('thanh điều hướng chọn đúng trang', async () => {
  const select = jest.fn();
  const tree = await render(<TabBar active={0} top={0} select={select} />);
  const tabs = tree.root.findAllByType(TouchableRipple);
  expect(tabs.map(x => x.props.accessibilityState.selected)).toEqual([
    true,
    false,
    false,
    false,
  ]);
  tabs[2].props.onPress();
  expect(select).toHaveBeenCalledWith(2);
  await act(async () => tree.unmount());
});
