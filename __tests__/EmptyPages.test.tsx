import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider, Text } from 'react-native-paper';
import { type Budget, initial } from '../src/domain/domain';
import { budgetDay } from '../src/domain/finance';
import Budgets from '../src/features/budgets/screens/Budgets';
import History, { noFilter } from '../src/features/entries/screens/History';
import { lightTheme } from '../src/theme';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const nothing = () => {};
const add = jest.fn();
const menu = jest.fn();
const searching = jest.fn();
let view: ReactTestRenderer;
const show = (page: React.ReactElement) =>
  act(() => {
    view = create(<PaperProvider theme={lightTheme}>{page}</PaperProvider>);
  });
afterEach(() => act(() => view.unmount()));
const words = () =>
  view.root
    .findAllByType(Text)
    .map(x =>
      [x.props.children]
        .flat()
        .map(c => c?.props?.children ?? c)
        .join(''),
    )
    .join('|');
const labelled = (label: string) =>
  view.root.findAll(
    x => x.props.accessibilityLabel === label && !!x.props.onPress,
  );

const history = (empty: boolean) => (
  <History
    menu={menu}
    searching={false}
    setSearching={searching}
    query=""
    search={nothing}
    filter={noFilter('2026-12')}
    setFilter={nothing}
    months={[]}
    today="2026-12-22"
    empty={empty}
    showAll={nothing}
  >
    <Text>các giao dịch</Text>
  </History>
);

test('chưa có giao dịch: giữ nguyên đầu trang, bên dưới là một dòng chữ', () => {
  show(history(true));
  expect(words()).toBe('Giao dịch|Tháng 12|Tất cả|Thu|Chi|Chưa có giao dịch');
  expect(labelled('Tìm giao dịch').length).toBeGreaterThan(0);
  act(() => labelled('Mở menu')[0].props.onPress());
  expect(menu).toHaveBeenCalledTimes(1);
});

test('có giao dịch thì có tìm kiếm, tháng và loại', () => {
  show(history(false));
  expect(words()).toBe('Giao dịch|Tháng 12|Tất cả|Thu|Chi|các giao dịch');
  act(() => labelled('Tìm giao dịch')[0].props.onPress());
  expect(searching).toHaveBeenCalledWith(true);
});

const budgets = (list: Budget[], setDate: (date: string) => void = nothing) => (
  <Budgets
    d={{ ...initial, budgets: list }}
    date="2026-12-22"
    setDate={setDate}
    today="2026-12-22"
    back={nothing}
    add={add}
    open={nothing}
  />
);
const november: Budget = {
  id: 'b',
  category: 'food',
  limit: 1_000_000,
  month: '2026-11',
};

test('chưa có ngân sách: giữ đầu trang, bên dưới là một dòng chữ', () => {
  show(budgets([]));
  expect(words()).toBe('Ngân sách|Tháng 12|Chưa có ngân sách');
  act(() => labelled('Thêm ngân sách')[0].props.onPress());
  expect(add).toHaveBeenCalled();
});

test('mở ở tháng này, hoặc tháng gần nhất có ngân sách', () => {
  const at = (...months: string[]) =>
    budgetDay(
      { ...initial, budgets: months.map(month => ({ ...november, month })) },
      '2026-12-22',
    );
  expect(at()).toBe('2026-12-22');
  expect(at('2026-11', '2026-12')).toBe('2026-12-22');
  expect(at('2026-11', '2026-09')).toBe('2026-11-01');
});
