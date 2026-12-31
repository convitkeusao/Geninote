import React from 'react';
import { NativeModules, Share } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Text } from '../src/components/common';
import OverlayHost from '../src/components/common/overlays/OverlayHost';
import { StatementScreen } from '../src/screens/statement/StatementScreen';
import { lightTheme, ThemeProvider } from '../src/theme';
import {
  balance,
  type Data,
  type Entry,
  initial,
  onlineWallet,
  plain,
} from '../src/utils';
import {
  type Mark,
  PAGE,
  statementFile,
  statementPages,
} from '../src/utils/statementPdf';
import {
  buildStatement,
  STATEMENT_NOTE,
  statementText,
} from '../src/utils/statement';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const entry = (
  id: string,
  date: string,
  kind: Entry['kind'],
  amount: number,
  wallet = 'cash',
  note = '',
): Entry => ({
  id,
  date,
  kind,
  amount,
  wallet,
  note,
  category:
    kind === 'income' ? 'salary' : kind === 'expense' ? 'food' : 'deposit',
});
const data: Data = {
  ...initial,
  ready: true,
  wallets: [
    { ...initial.wallets[0], opening: 1000000 },
    onlineWallet(500000),
    { ...onlineWallet(0), id: 'g1', name: 'Mua xe', kind: 'goal' },
  ],
  entries: [
    entry('a', '2026-11-30', 'expense', 100000),
    entry('b', '2026-12-01', 'income', 2000000, 'online', 'Lương'),
    entry('c', '2026-12-31', 'expense', 50000, 'cash', 'Bún bò'),
    entry('t-out', '2026-12-10', 'deposit', 300000, 'online'),
    entry('t-in', '2026-12-10', 'withdraw', 300000, 'cash'),
    entry('s-out', '2026-12-15', 'deposit', 200000, 'cash'),
    entry('s-in', '2026-12-15', 'withdraw', 200000, 'g1'),
    entry('d', '2027-01-01', 'expense', 70000),
  ],
};
const december = '2026-12-20';

test('đầu kỳ cộng thu trừ chi ra đúng cuối kỳ', () => {
  const s = buildStatement(data, december);
  expect([s.from, s.to]).toEqual(['2026-12-01', '2026-12-31']);
  expect([s.opening, s.income, s.expense, s.closing]).toEqual([
    1400000, 2000000, 250000, 3150000,
  ]);
  expect(s.rows.map(r => [r.id, r.title, r.left])).toEqual([
    ['b', 'Lương', 3400000],
    ['s-out', 'Chuyển tới Mua xe', 3200000],
    ['c', 'Bún bò', 3150000],
  ]);
  expect(s.matched).toBe(true);
});

test('từng tài khoản tính cả tiền chuyển qua lại', () => {
  const cash = buildStatement(data, december, 'cash');
  expect([cash.opening, cash.income, cash.expense, cash.closing]).toEqual([
    900000, 300000, 250000, 950000,
  ]);
  expect(cash.rows[0].title).toBe('Nhận từ Tiền điện tử');
  expect(cash.account).toBe('Tiền mặt');
});

test('cuối kỳ của tháng sau cùng bằng số dư trong ứng dụng', () => {
  const total = plain(data).reduce((n, w) => n + balance(data, w), 0);
  expect(buildStatement(data, '2027-01-05').closing).toBe(total);
  const empty = buildStatement(data, '2027-02-05');
  expect(empty.rows).toEqual([]);
  expect([empty.opening, empty.closing]).toEqual([total, total]);
});

test('mã giữ nguyên khi số liệu giữ nguyên và đổi khi sửa giao dịch', () => {
  const { code } = buildStatement(data, december);
  expect(code).toMatch(/^GN(-[0-9A-F]{4}){3}$/);
  const shuffled = { ...data, entries: [...data.entries].reverse() };
  expect(buildStatement(shuffled, december).code).toBe(code);
  for (const change of [{ amount: 50001 }, { note: 'Bún' }, { date: december }])
    expect(
      buildStatement(
        {
          ...data,
          entries: data.entries.map(e =>
            e.id === 'c' ? { ...e, ...change } : e,
          ),
        },
        december,
      ).code,
    ).not.toBe(code);
});

test('trang sao kê chỉ hiện mã đối chiếu và chia sẻ được', async () => {
  const share = jest
    .spyOn(Share, 'share')
    .mockResolvedValue({ action: 'sharedAction' });
  let view!: ReactTestRenderer;
  await act(async () => {
    view = create(
      <ThemeProvider theme={lightTheme}>
        <StatementScreen
          data={data}
          owner="Lan"
          start={december}
          today="2027-01-10"
          back={() => {}}
        />
        <OverlayHost />
      </ThemeProvider>,
    );
  });
  const words = view.root
    .findAllByType(Text)
    .map(x => [x.props.children].flat().join(''));
  const s = buildStatement(data, december, undefined, 'Lan');
  expect(words).toContain(s.code);
  for (const gone of ['Số dư khớp', 'Trạng thái', STATEMENT_NOTE])
    expect(words).not.toContain(gone);
  await act(async () =>
    view.root
      .findAll(
        x =>
          x.props.accessibilityLabel === 'Chia sẻ dạng chữ' && x.props.onPress,
      )[0]
      .props.onPress(),
  );
  const { message } = share.mock.calls[0][0] as { message: string };
  expect(message).toBe(statementText(s));
  expect(message).toContain(s.code);
  expect(message).toContain(STATEMENT_NOTE);
  await act(async () => view.unmount());
});

const written = (marks: Mark[]) =>
  marks.flatMap(m => (m.kind === 'text' ? [m.text] : []));

test.each([0, 1, 18, 19, 25, 26, 27, 200])(
  'PDF có %i giao dịch: đủ dòng, đánh số trang, một mã đối chiếu, không tràn trang',
  count => {
    const s = buildStatement(
      {
        ...data,
        entries: Array.from({ length: count }, (_, i) =>
          entry(
            'x' + String(i).padStart(3, '0'),
            december,
            'expense',
            1000 + i,
            'cash',
            'Khoản ' + i,
          ),
        ),
      },
      december,
    );
    const pages = statementPages(s, '2027-01-10');
    const words = pages.flatMap(written);
    expect(words.filter(w => /^Khoản \d+$/.test(w))).toHaveLength(count);
    expect(words.filter(w => w === 'Mã đối chiếu')).toHaveLength(1);
    pages.forEach((page, i) => {
      expect(written(page)).toEqual(
        expect.arrayContaining([
          `Trang ${i + 1}/${pages.length}`,
          s.code,
          STATEMENT_NOTE,
        ]),
      );
      const footer = PAGE.height - 50;
      for (const m of page) {
        if (
          m.kind === 'text' &&
          /^(Khoản|Trạng thái|Mã đối chiếu)/.test(m.text)
        )
          expect(m.y).toBeLessThan(footer);
      }
    });
  },
);

test('nút Xuất PDF gửi đúng tệp sang Android, lỗi thì báo', async () => {
  const native = jest.fn().mockResolvedValueOnce(null);
  NativeModules.FinanceStatement = { share: native };
  let view!: ReactTestRenderer;
  await act(async () => {
    view = create(
      <ThemeProvider theme={lightTheme}>
        <StatementScreen
          data={data}
          start={december}
          today="2027-01-10"
          back={() => {}}
        />
        <OverlayHost />
      </ThemeProvider>,
    );
  });
  const press = () =>
    act(async () =>
      view.root
        .findAll(
          x => x.props.accessibilityLabel === 'Xuất PDF' && x.props.onPress,
        )[0]
        .props.onPress(),
    );
  await press();
  const s = buildStatement(data, december);
  expect(native).toHaveBeenCalledWith(
    statementFile(s),
    JSON.stringify(statementPages(s, '2027-01-10')),
  );
  expect(statementFile(s)).toMatch(/^sao-ke-2026-12-GN[-0-9A-F]+\.pdf$/);
  native.mockRejectedValueOnce(new Error('full'));
  await press();
  expect(JSON.stringify(view.toJSON())).toContain('Không thể tạo tệp PDF');
  await act(async () => view.unmount());
  delete NativeModules.FinanceStatement;
});
