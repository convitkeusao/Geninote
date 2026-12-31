import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { TransactionFormScreen } from '../src/screens/transactions/TransactionFormScreen';
import { lightTheme, ThemeProvider } from '../src/theme';
import { initial, type Entry } from '../src/utils';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

test('form không còn thêm ảnh; sửa giao dịch có ảnh cũ thì ảnh vẫn còn', async () => {
  const entry: Entry = {
    id: 'e1',
    wallet: 'cash',
    kind: 'expense',
    amount: 1000,
    date: '2026-12-01',
    category: 'food',
    note: '',
    attachment: 'file:///old.jpg',
  };
  const save = jest.fn();
  let view!: ReactTestRenderer;
  await act(async () => {
    view = create(
      <ThemeProvider theme={lightTheme}>
        <TransactionFormScreen
          d={{ ...initial, entries: [entry] }}
          entry={entry}
          back={() => {}}
          save={save}
        />
      </ThemeProvider>,
    );
  });
  expect(JSON.stringify(view.toJSON())).not.toContain('Ảnh');
  await act(async () =>
    view.root
      .findAll(
        x => x.props.accessibilityLabel === 'Lưu' && !!x.props.onPress,
      )[0]
      .props.onPress(),
  );
  expect(save.mock.calls[0][0].attachment).toBe('file:///old.jpg');
  await act(async () => view.unmount());
});
