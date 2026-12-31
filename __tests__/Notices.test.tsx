import React from 'react';
import { NativeModules } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { useNotices } from '../src/hooks/useNotices';
import { type Data, initial, validate } from '../src/utils';
import { transferBetweenWallets } from '../src/utils/financeData';
import { debtNotices, shownNoticeKeys } from '../src/utils/debtNotices';

const cash = { ...initial.wallets[0], opening: 9_000_000 };
const loan = {
  ...cash,
  id: 'momo',
  name: 'MoMo',
  kind: 'debt' as const,
  opening: -2_000_000,
  due: '2027-01-15',
  months: 2,
};
const lent = {
  ...cash,
  id: 'mai',
  name: 'Mai',
  kind: 'lent' as const,
  opening: 500_000,
  due: '2027-01-10',
};
const data: Data = validate({
  ...initial,
  ready: true,
  wallets: [cash, loan, lent],
});
const now = new Date(2027, 0, 9, 12).getTime();
const list = (d: Data, at = now) =>
  debtNotices(d, at).map(x => {
    const t = new Date(x.at);
    return [t.getMonth() + 1 + '/' + t.getDate(), t.getHours(), x.key, x.title];
  });

test('nhắc trước hạn, đúng hạn và quá hạn cho cả hai chiều', () => {
  expect(list(data).slice(0, 6)).toEqual([
    ['1/10', 8, 'mai', 'Hôm nay đến hạn thu nợ'],
    ['1/11', 8, 'mai', 'Quá hạn thu nợ 1 ngày'],
    ['1/12', 8, 'momo', 'Còn 3 ngày đến hạn trả nợ'],
    ['1/13', 8, 'mai', 'Quá hạn thu nợ 3 ngày'],
    ['1/14', 8, 'momo', 'Còn 1 ngày đến hạn trả nợ'],
    ['1/15', 8, 'momo', 'Hôm nay đến hạn trả nợ'],
  ]);
  expect(debtNotices(data, now)[2].text).toBe(
    'MoMo · 1.000.000 đ · hạn 15/01/2027',
  );
  expect(list(data).at(-1)).toEqual([
    '2/22',
    8,
    'momo',
    'Quá hạn trả nợ 7 ngày',
  ]);
});

test('trả xong kỳ nào thì thôi nhắc kỳ đó; đổi giờ và tắt được', () => {
  const paid = transferBetweenWallets(data, 'cash', 'momo', 1_000_000, '');
  const momo = list(paid).filter(x => x[2] === 'momo');
  expect(momo[0]).toEqual(['2/12', 8, 'momo', 'Còn 3 ngày đến hạn trả nợ']);
  const all = transferBetweenWallets(paid, 'cash', 'momo', 1_000_000, '');
  expect(list(all).some(x => x[2] === 'momo')).toBe(false);
  expect(list({ ...data, noticeTime: '20:00' })[0][1]).toBe(20);
  expect(debtNotices({ ...data, dueNotices: false }, now)).toEqual([]);
  expect(() => validate({ ...data, noticeTime: '25:00' })).toThrow();
});

test('thông báo đã hiện chỉ giữ cho khoản còn đến hạn', () => {
  expect(shownNoticeKeys(data, '2027-01-09')).toEqual(['mai']);
  expect(shownNoticeKeys(data, '2027-01-12')).toEqual(['momo', 'mai']);
});

test('gửi lịch sang Android và chỉ xin quyền khi có khoản cần nhắc', async () => {
  jest.useFakeTimers({ now });
  const native = {
    sync: jest.fn().mockResolvedValue(null),
    allowed: jest.fn().mockResolvedValue(true),
    opened: jest.fn().mockResolvedValue(null),
  };
  NativeModules.FinanceNotice = native;
  const save = jest.fn();
  const open = jest.fn();
  let found: ReturnType<typeof useNotices>;
  const Probe = ({ d, locked = false }: { d: Data; locked?: boolean }) => {
    found = useNotices(d, '2027-01-09', locked, save, open);
    return null;
  };
  let view!: ReactTestRenderer;
  await act(async () => {
    view = create(<Probe d={{ ...data, wallets: [cash] }} />);
  });
  expect(native.sync).toHaveBeenLastCalledWith('[]', []);
  expect(native.allowed).toHaveBeenCalledTimes(1);
  await act(async () => view.update(<Probe d={data} />));
  expect(native.allowed).toHaveBeenCalledTimes(2);
  const [sent, keep] = native.sync.mock.calls.at(-1)!;
  expect(JSON.parse(sent)).toEqual(debtNotices(data, now));
  expect(keep).toEqual(['mai']);
  expect(found).toMatchObject({ on: true, blocked: false, time: '08:00' });
  await act(async () => found!.toggle());
  expect(save.mock.calls[0][0].dueNotices).toBe(false);
  expect(open).not.toHaveBeenCalled();
  native.opened.mockResolvedValueOnce('momo');
  const calls = native.opened.mock.calls.length;
  await act(async () => view.update(<Probe d={data} locked />));
  expect(native.opened).toHaveBeenCalledTimes(calls);
  await act(async () => view.update(<Probe d={data} />));
  expect(open.mock.calls).toEqual([['momo']]);
  await act(async () => view.unmount());
  delete NativeModules.FinanceNotice;
  jest.useRealTimers();
});
