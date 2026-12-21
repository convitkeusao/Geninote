import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider } from 'react-native-paper';
import { HistoryGroup } from '../src/features/entries';
import * as item from '../src/features/entries/components/TransactionItem';
import type { Entry } from '../src/domain/domain';
import { lightTheme } from '../src/theme';

test('ngày đã hiện chỉ vẽ lại khi giao dịch hoặc tên ví đổi', () => {
  const drawn = jest.spyOn(item, 'TransactionItem');
  const entry = (id: string): Entry => ({
    id,
    wallet: 'cash',
    kind: 'expense',
    amount: 1000,
    date: '2026-12-23',
    category: 'food',
    note: '',
  });
  const [a, b] = [entry('a'), entry('b')];
  const page = (entries: Entry[], wallet = 'Tiền mặt') => (
    <PaperProvider theme={lightTheme}>
      <HistoryGroup
        date="2026-12-23"
        today="2026-12-23"
        entries={entries}
        walletName={() => wallet}
        open={() => {}}
      />
    </PaperProvider>
  );
  let view!: ReactTestRenderer;
  act(() => {
    view = create(page([a, b]));
  });
  expect(drawn).toHaveBeenCalledTimes(2);
  act(() => view.update(page([a, b])));
  expect(drawn).toHaveBeenCalledTimes(2);
  act(() => view.update(page([{ ...a, amount: 5 }, b])));
  expect(drawn).toHaveBeenCalledTimes(4);
  act(() => view.update(page([{ ...a, amount: 5 }, b], 'Ngân hàng')));
  expect(drawn).toHaveBeenCalledTimes(6);
  act(() => view.unmount());
});
