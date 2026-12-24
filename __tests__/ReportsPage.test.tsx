import React, { useState } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Circle } from 'react-native-svg';
import { Entry } from '../src/domain/domain';
import { Reports, thisMonth } from '../src/features/reports/screens/Reports';
import OverlayHost from '../src/components/overlays/Overlays';
import { lightTheme, ThemeProvider } from '../src/theme';
import { Text } from '../src/components';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

function Page(
  props: Omit<React.ComponentProps<typeof Reports>, 'view' | 'setView'>,
) {
  const [view, setView] = useState(thisMonth(props.today));
  return <Reports {...props} view={view} setView={setView} />;
}
const entry = (
  id: string,
  date: string,
  amount: number,
  category = 'food',
): Entry => ({
  id,
  date,
  amount,
  category,
  kind: category === 'salary' ? 'income' : 'expense',
  wallet: 'cash',
  note: '',
});
const entries = [
  entry('a', '2026-12-22', 185000),
  entry('b', '2026-12-19', 615000, 'shopping'),
  entry('c', '2026-11-10', 1000000),
  entry('d', '2026-12-01', 9000000, 'salary'),
];
const history = jest.fn();
let view: ReactTestRenderer;
const show = (list: Entry[]) => {
  act(() => {
    view = create(
      <ThemeProvider theme={lightTheme}>
        <Page
          entries={list}
          today="2026-12-22"
          menu={() => {}}
          history={history}
        />
        <OverlayHost />
      </ThemeProvider>,
    );
  });
};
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
const press = (label: string) =>
  act(() =>
    view.root
      .findAll(
        x =>
          !!x.props.onPress &&
          (x.props.accessibilityLabel === label ||
            x.props.label === label ||
            x.props.title === label ||
            x.props.children === label),
      )[0]
      .props.onPress(),
  );

test('tháng này: tổng, so sánh, cột hôm nay và danh mục', () => {
  show(entries);
  const text = words();
  expect(text).toContain('Tháng 12|Chi|Thu');
  expect(text).toMatch(/Đã chi\|800\.000/);
  expect(text).toMatch(/Ít hơn 200\.000 đ so với cùng kỳ tháng 11/);
  expect(text).toMatch(/Mua sắm\|615\.000 đ\|77%/);
  // The ring has one part for each category, each in a colour of its own.
  const parts = view.root.findAllByType(Circle).map(x => x.props.stroke);
  expect(parts).toHaveLength(2);
  expect(new Set(parts).size).toBe(2);
  press('Mua sắm, 77%, 615.000 đ');
  expect(history).toHaveBeenCalledWith([entries[1]], 'Mua sắm · Tháng 12');
});

test('đổi sang thu và sang tháng khác', () => {
  show(entries);
  press('Thu');
  expect(words()).toMatch(/Đã thu\|9\.000\.000/);
  // Nothing came in a month earlier, so there is nothing to compare with.
  expect(words()).not.toContain('so với');
  press('Chi');
  press('Tháng 12');
  act(() =>
    view.root
      .findAll(
        x =>
          typeof x.props.onPress === 'function' &&
          x.props.label === 'Tháng 11 năm 2026',
      )[0]
      .props.onPress(),
  );
  expect(words()).toMatch(/Đã chi\|1\.000\.000/);
});

test('tháng chưa có khoản nào: giữ đầu trang, bên dưới là một dòng chữ', () => {
  show([]);
  expect(words()).toBe('Báo cáo|Tháng 12|Chi|Thu|Chưa có khoản chi nào');
  press('Thu');
  expect(words()).toContain('Chưa có khoản thu nào');
});
