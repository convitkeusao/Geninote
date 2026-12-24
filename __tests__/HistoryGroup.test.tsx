import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider } from 'react-native-paper';
import { HistoryGroup } from '../src/features/entries';
import * as item from '../src/components/lists/ItemRow';
import { Text } from 'react-native-paper';
import type { Entry } from '../src/domain/domain';
import { lightTheme } from '../src/theme';

test('ngày đã hiện chỉ vẽ lại khi giao dịch đổi', () => {
  const drawn = jest.spyOn(item, 'ItemRow');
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
  const page = (entries: Entry[]) => (
    <PaperProvider theme={lightTheme}>
      <HistoryGroup
        date="2026-12-23"
        today="2026-12-23"
        entries={entries}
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
  // The day's total stands beside its name, unless one line says it already.
  const shows = (total: string) =>
    view.root.findAllByType(Text).some(x => x.props.children === total);
  expect(shows('−1.005 đ')).toBe(true);
  act(() => view.update(page([{ ...a, kind: 'income', amount: 3000 }, b])));
  expect(shows('+2.000 đ')).toBe(true);
  act(() => view.update(page([a])));
  expect(shows('−1.000 đ')).toBe(false);
  act(() => view.unmount());
});
