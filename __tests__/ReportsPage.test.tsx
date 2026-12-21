import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider, Text } from 'react-native-paper';
import { Entry } from '../src/domain/domain';
import { Reports } from '../src/features/reports/screens/Reports';
import { lightTheme } from '../src/theme';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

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
const add = jest.fn();
let view: ReactTestRenderer;
const show = (list: Entry[]) => {
  act(() => {
    view = create(
      <PaperProvider theme={lightTheme}>
        <Reports
          entries={list}
          today="2026-12-22"
          back={() => {}}
          history={history}
          add={add}
        />
      </PaperProvider>,
    );
  });
  // The chart draws once it knows its width.
  act(() =>
    view.root
      .findAll(x => typeof x.type === 'string' && !!x.props.onLayout)
      .forEach(x =>
        x.props.onLayout({ nativeEvent: { layout: { width: 348 } } }),
      ),
  );
};
afterEach(() => act(() => view.unmount()));
const words = () =>
  view.root
    .findAllByType(Text)
    .map(x => [x.props.children].flat().join(''))
    .join('|');
const press = (label: string) =>
  act(() =>
    view.root
      .findAll(
        x =>
          !!x.props.onPress &&
          (x.props.accessibilityLabel === label ||
            x.props.label === label ||
            x.props.children === label),
      )[0]
      .props.onPress(),
  );

test('tháng này: tổng, so sánh, cột hôm nay và danh mục', () => {
  show(entries);
  const text = words();
  expect(text).toContain('Tháng 12/2026');
  expect(text).toMatch(/Đã chi\|800\.000/);
  expect(text).toMatch(/Ít hơn cùng kỳ tháng 11: 200\.000.*\(−20%\)/);
  expect(text).toMatch(/Hôm nay, 22\/12\|185\.000/);
  expect(text).toContain('500k|1tr|1|8|15|22|31');
  expect(text).toMatch(/Mua sắm\|615\.000.{0,3}\|77%/);
  press('Mua sắm, 615.000 đ, 77%');
  expect(history).toHaveBeenCalledWith([entries[1]]);
});

test('đổi sang thu nhập, tuần, ngày và kỳ trước', () => {
  show(entries);
  press('Thu nhập');
  expect(words()).toMatch(/Đã thu\|9\.000\.000/);
  expect(words()).toContain('Chưa có số liệu cùng kỳ tháng 11 để so sánh');
  press('Chi tiêu');
  press('Kỳ trước');
  expect(words()).toMatch(/T3, 10\/11\|1\.000\.000/);
  press('Kỳ sau');
  press('Ngày');
  expect(words()).toMatch(/Đã chi\|185\.000/);
  press('Tuần');
  expect(words()).toContain('T2|T3|T4|T5|T6|T7|CN');
});

test('kỳ không có khoản nào vẫn hiện đủ khối', () => {
  show([entries[2]]);
  expect(words()).toMatch(/Đã chi\|0 đ/);
  expect(words()).toContain('Theo danh mục|Chưa có khoản chi nào');
});

test('chưa ghi gì thì mời ghi giao dịch', () => {
  show([]);
  expect(words()).toContain('Chưa có báo cáo');
  press('Ghi giao dịch');
  expect(add).toHaveBeenCalled();
});
