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
let view: ReactTestRenderer;
const show = (page: React.ReactElement) =>
  act(() => {
    view = create(<PaperProvider theme={lightTheme}>{page}</PaperProvider>);
  });
afterEach(() => act(() => view.unmount()));
const words = () =>
  view.root
    .findAllByType(Text)
    .map(x => [x.props.children].flat().join(''))
    .join('|');
const labelled = (label: string) =>
  view.root.findAll(
    x => x.props.accessibilityLabel === label && !!x.props.onPress,
  );

const history = (empty: boolean) => (
  <History
    report={nothing}
    add={add}
    query=""
    search={nothing}
    listen={nothing}
    filter={noFilter('2026-12')}
    setFilter={nothing}
    months={[]}
    empty={empty}
    partial={false}
    showAll={nothing}
  >
    <Text>các giao dịch</Text>
  </History>
);

test('chưa có giao dịch: chỉ còn tiêu đề, nút + và hình', () => {
  show(history(true));
  expect(words()).toBe(
    'Giao dịch|Chưa có giao dịch|Mọi khoản thu chi sẽ nằm ở đây.',
  );
  expect(labelled('Báo cáo')).toHaveLength(0);
  act(() => labelled('Ghi giao dịch')[0].props.onPress());
  expect(add).toHaveBeenCalledTimes(1);
});

test('có giao dịch thì tìm kiếm và bộ lọc vẫn ở đó', () => {
  show(history(false));
  expect(words()).toContain('Tháng 12/2026|Loại|Danh mục|các giao dịch');
  expect(labelled('Báo cáo').length).toBeGreaterThan(0);
});

const budgets = (list: Budget[], setDate: (date: string) => void = nothing) => (
  <Budgets
    d={{ ...initial, budgets: list }}
    date="2026-12-22"
    setDate={setDate}
    today="2026-12-22"
    add={add}
    edit={nothing}
    open={nothing}
  />
);
const november: Budget = {
  id: 'b',
  category: 'food',
  limit: 1_000_000,
  month: '2026-11',
};

test('chưa từng có ngân sách: không hiện thanh chọn tháng', () => {
  show(budgets([]));
  expect(words()).toBe(
    'Ngân sách|Chưa có ngân sách|Đặt hạn mức để biết còn được chi bao nhiêu.',
  );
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

test('chỉ tháng khác có ngân sách: vẫn đổi được tháng', () => {
  const setDate = jest.fn();
  show(budgets([november], setDate));
  expect(words()).toBe(
    'Ngân sách|Tháng 12/2026|Chưa có ngân sách|Đặt hạn mức để biết còn được chi bao nhiêu.',
  );
  act(() => labelled('Tháng trước')[0].props.onPress());
  expect(setDate).toHaveBeenCalled();
});
