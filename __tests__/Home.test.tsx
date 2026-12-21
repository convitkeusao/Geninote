import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { AppState, View } from 'react-native';
import Home from '../src/features/home/screens/Home';
import { PaperProvider } from 'react-native-paper';
import { darkTheme, lightTheme } from '../src/theme';
import { Entry } from '../src/domain/domain';

jest.mock(
  '../src/components/icons/icons',
  () => new Proxy({}, { get: () => () => null }),
);

const sample: Entry = {
  id: '1',
  wallet: 'cash',
  kind: 'expense',
  amount: 35000,
  date: '2026-12-05',
  category: 'food',
  note: '',
};
describe.each([
  ['sáng', lightTheme],
  ['tối', darkTheme],
] as const)('Trang chủ %s', (_, theme) => {
  test.each([false, true])(
    'hiển thị an toàn khi có dữ liệu = %s',
    async populated => {
      const action = jest.fn();
      let tree!: ReactTestRenderer;
      await act(async () => {
        tree = create(
          <PaperProvider theme={theme}>
            <Home
              history={action}
              debts={action}
              wallets={action}
              top={0}
              notify={action}
              hasAlerts={false}
              profile={action}
              people={
                populated
                  ? [{ id: 'd', name: 'Anh Nam', kind: 'lent', amount: 500000 }]
                  : []
              }
              openDebt={action}
              available={populated ? 123456789012 : 0}
              entries={populated ? [sample] : []}
              today="2026-12-17"
            />
          </PaperProvider>,
        );
      });
      // A whitespace-only JSX child in a pressable also crashes Android's renderer.
      for (const view of tree.root.findAllByType(View)) {
        expect(
          view.children.filter(child => typeof child === 'string'),
        ).toEqual([]);
      }
      const output = JSON.stringify(tree.toJSON());
      // Every block stays on the page, with zeros when there is no data yet.
      for (const label of ['Tháng 12', 'Thu', 'Chi', 'Mình nợ', 'Họ nợ mình'])
        expect(output).toContain(label);
      // Without debts: a note in the card, and no link to an empty list.
      expect(output.includes('Chưa có khoản nợ nào')).toBe(!populated);
      expect(output.includes('Xem tất cả')).toBe(populated);
      expect(output.includes('+500.000 đ')).toBe(populated);
      expect(output.includes('35.000 đ')).toBe(populated);
      expect(output).not.toContain('thiết lập');
      expect(output).toContain(populated ? '123.456.789.012 đ' : '0 đ');
      // Recording has one entry point, the + button outside this page.
      expect(output).not.toContain('Thêm');
      // The latest entries and the month's spending live on their own pages.
      expect(output).not.toContain('Ăn uống');
      await act(async () => tree.unmount());
    },
  );
});

test('mở lại app vào buổi khác thì đổi lời chào', async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 22, 23) });
  const listen = jest.spyOn(AppState, 'addEventListener');
  const none = () => {};
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(
      <PaperProvider theme={lightTheme}>
        <Home
          top={0}
          today="2026-12-23"
          hasAlerts={false}
          available={0}
          people={[]}
          entries={[]}
          notify={none}
          profile={none}
          history={none}
          wallets={none}
          debts={none}
          openDebt={none}
        />
      </PaperProvider>,
    );
  });
  expect(JSON.stringify(tree.toJSON())).toContain('Chào buổi tối,');
  jest.setSystemTime(new Date(2026, 11, 23, 7));
  await act(async () => {
    for (const [, call] of listen.mock.calls) call('active');
  });
  expect(JSON.stringify(tree.toJSON())).toContain('Chào buổi sáng,');
  await act(async () => tree.unmount());
  listen.mockRestore();
  jest.useRealTimers();
});
