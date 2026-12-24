import React from 'react';
import {
  BackHandler,
  NativeModules,
  ScrollView,
  Text,
  TextInput,
} from 'react-native';
import {
  act,
  create,
  type ReactTestInstance,
  type ReactTestRenderer,
} from 'react-test-renderer';

import {
  type Data,
  type Entry,
  type Wallet,
  day,
  initial,
  monthName,
  plain,
  upgradeWallets,
  validate,
} from '../src/domain/domain';
import { Header } from '../src/components/layout/Header';

// Goes through the whole app the way a user does, to see that every page opens,
// shows the data it should and leads back to where it was opened from.

NativeModules.FinanceDevice = {
  open: jest.fn(async () => null),
  readAttachment: jest.fn(async () => 'data:image/jpeg;base64,AA'),
  deleteAttachment: jest.fn(),
};
// Read once the fake above is in place.
const App = (require('../src/app/App') as typeof import('../src/app/App'))
  .default;

let mockData: Data;
let mockFails = false;
const mockSaved: Data[] = [];
jest.mock('../src/database/finance', () => ({
  loadFinanceData: async () => {
    if (mockFails) throw new Error('unreadable');
    return mockData;
  },
  saveFinanceData: async (value: Data) => {
    mockSaved.push(value);
  },
}));
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const today = day();
const wallet = (
  id: string,
  name: string,
  opening: number,
  kind?: Wallet['kind'],
): Wallet => ({
  id,
  name,
  opening,
  type: 'Tiền mặt',
  note: '',
  color: '#336633',
  ...(kind ? { kind } : {}),
});
const entry = (
  id: string,
  from: string,
  kind: Entry['kind'],
  amount: number,
  category: string,
  note: string,
): Entry => ({ id, wallet: from, kind, amount, category, note, date: today });
const sample = () =>
  validate({
    ...initial,
    ready: true,
    profileName: 'Lan',
    wallets: [
      wallet('cash', 'Ví chính', 5000000),
      wallet('w2', 'Ngân hàng', 1000000),
      { ...wallet('b1', 'Anh Hùng', -300000, 'debt'), due: today },
      wallet('l1', 'Chị Mai', 200000, 'lent'),
      { ...wallet('g1', 'Mua xe', 0, 'goal'), target: 9000000 },
    ],
    entries: [
      entry('e1', 'cash', 'expense', 45000, 'food', 'Bún bò'),
      entry(
        't1-out',
        'cash',
        'deposit',
        100000,
        'deposit',
        'Chuyển tiền · gửi',
      ),
      entry('t1-in', 'w2', 'withdraw', 100000, 'withdraw', 'Chuyển tiền · gửi'),
    ],
    budgets: [
      { id: 'n1', category: 'food', limit: 50000, month: today.slice(0, 7) },
    ],
  });

let app: ReactTestRenderer;
const wait = (ms = 800) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });
const words = (node: ReactTestInstance): string =>
  node.children.map(c => (typeof c === 'string' ? c : words(c))).join('');
const texts = () => app.root.findAllByType(Text).map(words);
async function start(data: Data) {
  mockData = data;
  mockSaved.length = 0;
  await act(async () => {
    app = create(<App />);
  });
  // The splash picture comes first.
  expect(texts()).toEqual([]);
  await wait(1600);
}
/** Presses what carries this label, or else this text. */
async function press(name: string) {
  const all = app.root.findAll(
    n =>
      typeof n.props.onPress === 'function' &&
      (n.props.accessibilityLabel === name || words(n) === name),
  );
  const near = all.length
    ? all
    : app.root.findAll(
        n => typeof n.props.onPress === 'function' && words(n).includes(name),
      );
  if (!near.length)
    throw new Error('Không thấy "' + name + '" trong: ' + texts().join(' | '));
  await act(async () => {
    near[near.length - 1].props.onPress({ stopPropagation() {} });
  });
  await wait();
}
/** The phone's back button: the newest handler that takes it wins. */
const goBack = async () => {
  await act(async () => {
    [...handlers].reverse().some(on => on());
  });
  await wait();
};
const see = (...names: string[]) => {
  const shown = texts().join(' | ');
  for (const name of names) expect(shown).toContain(name);
};

const handlers: (() => boolean | null | undefined)[] = [];
beforeEach(() => {
  jest.useFakeTimers();
  handlers.length = 0;
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, on) => {
    handlers.push(on);
    return { remove: () => void handlers.splice(handlers.indexOf(on), 1) };
  });
});
afterEach(async () => {
  await act(async () => app.unmount());
  jest.useRealTimers();
});

const go = async (...steps: string[]) => {
  for (const step of steps) {
    await (step === '<' ? goBack() : press(step));
    // On every page the header stays put while the rest scrolls.
    for (const area of app.root.findAllByType(ScrollView))
      expect(area.findAllByType(Header)).toHaveLength(0);
  }
};
const type = async (field: number, value: string) => {
  await act(async () => {
    app.root.findAllByType(TextInput)[field].props.onChangeText(value);
  });
  await wait();
};
const last = () => mockSaved[mockSaved.length - 1];

test('mở từng màn từ menu rồi quay lại', async () => {
  await start(sample());
  for (const [name, shown] of [
    ['Ngân sách', 'Đã chi 45.000 / 50.000 đ'],
    ['Tài khoản', 'Ngân hàng'],
    ['Sổ nợ', 'Chị Mai'],
    ['Mục tiêu tiết kiệm', 'Mua xe'],
    ['Cài đặt', 'Giao diện'],
  ]) {
    await go('Mở menu', name);
    see(shown);
    await go('<');
    // The menu closed when its page opened.
    see('Tổng số dư');
    expect(texts()).not.toContain('Mục tiêu tiết kiệm');
  }
  await go('Hồ sơ');
  see('Chưa liên kết', 'Máy này không dùng được Google Drive');
  await go('Đóng');
  see('Tổng số dư');
  await go('Báo cáo');
  see('Đã chi', 'Ăn uống');
  await go('<');
  see('Tổng số dư');
});

test('Giao dịch: lọc thu chi, tìm trong mọi tháng, quay lại thì đóng tìm', async () => {
  const data = sample();
  const old = { ...entry('e0', 'cash', 'expense', 70000, 'food', 'Lẩu cũ') };
  const pay = entry('e2', 'cash', 'income', 9000000, 'salary', 'Lương tháng');
  await start(
    validate({
      ...data,
      entries: [...data.entries, pay, { ...old, date: '2020-01-05' }],
    }),
  );
  await go('Giao dịch');
  see('Hôm nay', 'Bún bò', 'Lương tháng', '+9.000.000 đ', '−45.000 đ');
  expect(texts()).not.toContain('Lẩu cũ');
  await go('Thu');
  see('Lương tháng');
  expect(texts()).not.toContain('Bún bò');
  // The chosen kind and month do not limit the search.
  await go('Tìm giao dịch');
  await type(0, 'ăn uống');
  see('Bún bò', 'Lẩu cũ', 'Chủ Nhật, 05/01/2020');
  expect(texts()).not.toContain('Lương tháng');
  await go('Lẩu cũ, Ăn uống, −70.000 đ', '<');
  see('Bún bò', 'Lẩu cũ');
  await type(0, 'không có đâu');
  see('Không có giao dịch');
  await go('<');
  see('Lương tháng', 'Tất cả');
  expect(texts()).not.toContain('Bún bò');
  await go('<');
  see('Tổng số dư');
});

test('menu và nút + cũng có ở Giao dịch', async () => {
  await start(sample());
  await go('Giao dịch', 'Mở menu', 'Sổ nợ', '<');
  see('Bún bò');
  await go('Mở menu ghi giao dịch', 'Ghi khoản thu');
  see('Ghi khoản thu', 'Lương');
  await go('<');
  see('Bún bò');
});

test('nút + mở ba cách ghi, đóng lại khi quay lại', async () => {
  await start(sample());
  await go('Mở menu ghi giao dịch');
  see('Ghi khoản nợ');
  expect(texts().join()).not.toContain('Chuyển tiền');
  see('Ghi khoản thu', 'Ghi khoản chi');
  await go('<');
  expect(texts()).not.toContain('Ghi khoản nợ');
  await go('Mở menu ghi giao dịch', 'Ghi khoản chi');
  see('Ghi khoản chi', 'Ăn uống');
  await type(0, '45.000');
  await go('Đi lại', 'Lưu');
  expect(last().entries[0]).toMatchObject({
    kind: 'expense',
    amount: 45000,
    category: 'transport',
    date: today,
  });
  see('Tổng số dư');
});

test('menu đóng bằng nút quay lại và khi chạm ra ngoài', async () => {
  await start(sample());
  for (const close of ['<', 'Đóng menu']) {
    await go('Mở menu');
    see('Mục tiêu tiết kiệm');
    await go(close);
    expect(texts()).not.toContain('Mục tiêu tiết kiệm');
    see('Tổng số dư');
  }
});

test('lời nhắc ở Tổng quan mở đúng khoản nợ và ngân sách', async () => {
  await start(sample());
  see('Lời nhắc', 'Đến hạn hôm nay', 'Đã dùng 90%');
  await go('Bạn nợ Anh Hùng 300.000 đ, Đến hạn hôm nay');
  see('Trả nợ');
  // Someone who is owed money is not a wallet.
  await go('Trả nợ');
  see('Từ', 'Đến', 'Anh Hùng');
  await go('<', '<');
  see('Tổng số dư');
  await go('Ngân sách Ăn uống, Đã dùng 90%');
  see('50.000 đ');
  expect(texts()).not.toContain('Lời nhắc');
  await go('<');
  see('Tổng số dư');
});

test('không có gì cần nhắc: khen một câu, người mới thì hiện việc nên làm', async () => {
  const wallets = sample().wallets.filter(w => w.id !== 'b1');
  const calm = (change: Partial<Data>) =>
    start({ ...sample(), budgets: [], wallets, ...change });
  await calm({});
  see('Lời nhắc', 'Bạn đang làm rất tốt');
  expect(texts()).not.toContain('Bắt đầu');
  for (const [step, form] of [
    ['Ghi khoản chi đầu tiên', 'Ghi khoản chi'],
    ['Đặt ngân sách tháng này', 'Hạn mức'],
    ['Tạo mục tiêu tiết kiệm', 'Thêm mục tiêu'],
  ]) {
    await calm({ entries: [] });
    see('Bắt đầu');
    expect(texts()).not.toContain('Bạn đang làm rất tốt');
    await go(step);
    if (form === 'Hạn mức')
      expect(
        app.root.findAllByProps({ accessibilityLabel: form }).length,
      ).toBeGreaterThan(0);
    else see(form);
  }
});

test('nợ đến hạn vẫn hiện ở Tổng quan dù trước đây đã tắt thông báo', async () => {
  await start({ ...sample(), dueNotices: false, silent: ['b1'] });
  see('Lời nhắc', 'Đến hạn hôm nay');
  // What was saved before stays as it was.
  await go('Mở menu ghi giao dịch', 'Ghi khoản chi');
  await type(0, '1.000');
  await go('Lưu');
  expect(last()).toMatchObject({ dueNotices: false, silent: ['b1'] });
});

test('tài khoản, khoản nợ và mục tiêu mở đúng trang', async () => {
  await start(sample());
  await go('Tài khoản');
  see('Tài khoản', '1.100.000 đ');
  await go('Ngân hàng, 1.100.000 đ, sửa số dư');
  see('Số dư hiện tại');
  await go('<', '<', 'Mở menu', 'Sổ nợ', 'Mình nợ', 'Anh Hùng');
  see('Trả nợ');
  await go('<', '<', 'Mở menu', 'Mục tiêu tiết kiệm', 'Mua xe', 'Để dành', '<');
  see('Rút ra');
});

test('xóa giao dịch thì về lại danh sách', async () => {
  await start(sample());
  await go('Giao dịch', 'Bún bò', 'Xóa', 'Hủy');
  expect(mockSaved).toHaveLength(0);
  await go('Xóa', 'Xóa');
  expect(last().entries.map(e => e.id)).toEqual(['t1-out', 't1-in']);
  see('Đã xóa giao dịch', 'Chưa có giao dịch');
});

test('xóa giao dịch mở từ một danh mục thì vẫn ở lại danh sách đó', async () => {
  const title = 'Ăn uống · ' + monthName(today);
  await start(sample());
  await go('Báo cáo');
  await go('Ăn uống, ' + (await titleOf('Ăn uống')));
  await go('Bún bò', 'Xóa', 'Xóa');
  see('Đã xóa giao dịch', title);
});

test('khoản từng lặp lại không tự ghi thêm, mở ra như khoản thường', async () => {
  const data = sample();
  const old: Entry = {
    ...entry('r1', 'cash', 'expense', 20000, 'housing', 'Tiền trọ'),
    date: day(new Date(Date.now() - 40 * 86400000)),
    repeat: 'weekly',
  };
  await start(validate({ ...data, entries: [...data.entries, old] }));
  expect(mockSaved).toHaveLength(0);
  await go('Giao dịch', 'Tìm giao dịch');
  await type(0, 'tiền trọ');
  await go('Tiền trọ, Nhà ở, −20.000 đ');
  see('Danh mục', 'Nhà ở');
  expect(texts()).not.toContain('Lặp lại');
});

test('xóa một lần để dành thì bỏ cả hai phía', async () => {
  await start(sample());
  await go('Mở menu', 'Mục tiêu tiết kiệm', 'Mua xe', 'Để dành');
  await type(0, '500000');
  await go('Lưu', 'Để dành từ Ví chính', 'Xóa');
  see('Xóa lần để dành này?');
  await go('Xóa');
  expect(last().entries.map(e => e.id)).toEqual(['e1', 't1-out', 't1-in']);
  see('Đã xóa lần để dành');
});

test('chỉ có hai tài khoản: thiếu thì tự có thêm, hai tài khoản chính không xóa được', async () => {
  await start(sample());
  await go('Tài khoản', 'Ngân hàng, 1.100.000 đ, sửa số dư');
  const trash = () =>
    app.root.findAllByProps({ accessibilityLabel: 'Xóa tài khoản' }).length;
  expect(trash()).toBe(0);
  await type(0, '300000');
  await go('Lưu');
  see('Tài khoản', '300.000 đ');
  await act(async () => app.unmount());

  // Older versions could make more.
  const old = sample();
  await start({ ...old, wallets: [...old.wallets, wallet('w3', 'MoMo', 0)] });
  await go('Tài khoản', 'Ngân hàng, 1.100.000 đ, sửa số dư', 'Xóa tài khoản');
  see('Không thể xóa tài khoản này');
  expect(mockSaved).toHaveLength(0);
  await go('<', 'MoMo, 0 đ, sửa số dư', 'Xóa tài khoản', 'Xóa');
  expect(last().wallets.map(w => w.id)).not.toContain('w3');

  const alone = upgradeWallets({
    ...old,
    wallets: old.wallets.filter(w => w.id !== 'w2'),
    entries: [],
  });
  expect(plain(alone).map(w => w.name)).toEqual(['Ví chính', 'Tiền điện tử']);
  expect(upgradeWallets(alone).wallets).toEqual(alone.wallets);
});

test('chỉ xóa được nợ và mục tiêu chưa có giao dịch', async () => {
  await start(sample());
  await go('Mở menu', 'Mục tiêu tiết kiệm', 'Mua xe');
  await go('Xóa mục tiêu');
  see('Xóa mục tiêu này?');
  expect(mockSaved).toHaveLength(0);
  await go('Xóa');
  expect(last().wallets.map(w => w.id)).toEqual(['cash', 'w2', 'b1', 'l1']);
  see('Đã xóa mục tiêu', 'Chưa có mục tiêu nào');
});

test('để dành và trả nợ đi qua cùng một trang chuyển tiền', async () => {
  await start(sample());
  await go('Mở menu', 'Mục tiêu tiết kiệm', 'Mua xe', 'Để dành');
  await type(0, '500000');
  await go('Lưu');
  expect(
    last()
      .entries.slice(-2)
      .map(e => [e.wallet, e.amount]),
  ).toEqual([
    ['cash', 500000],
    ['g1', 500000],
  ]);
  see('Đã để dành', '500.000 đ');
  await go('<', '<', 'Mở menu', 'Sổ nợ', 'Mình nợ', 'Anh Hùng', 'Trả nợ');
  // What is owed is already filled in.
  await go('Lưu');
  see('Đã trả nợ', 'Đã trả hết');
});

test('đang nhập dở thì hỏi trước khi thoát', async () => {
  await start(sample());
  await go('Tài khoản', 'Ngân hàng, 1.100.000 đ, sửa số dư');
  await type(0, '1');
  await go('<');
  see('Bỏ thay đổi?');
  await go('Bỏ thay đổi');
  see('Tài khoản');
  expect(mockSaved).toHaveLength(0);
});

test('người mới: tạo ví xong là vào thẳng Tổng quan', async () => {
  await start(initial);
  see('Đăng nhập', 'để sao lưu dữ liệu lên Google Drive');
  await go('Bỏ qua');
  await type(0, '500000');
  await go('Hoàn tất');
  see('Tổng số dư', '500.000 đ');
  expect(last().ready).toBe(true);
});

test('không đọc được dữ liệu thì cho thử lại', async () => {
  mockFails = true;
  await start(sample());
  see('Không thể đọc dữ liệu');
  mockFails = false;
  await go('Thử lại');
  see('Tổng số dư');
});

/** Scrolls the page so that its end is near. */
const scroll = async (y: number) => {
  await act(async () => {
    app.root.findAllByType(ScrollView)[0].props.onScroll({
      nativeEvent: {
        contentOffset: { y },
        layoutMeasurement: { height: 700 },
        contentSize: { height: y + 800 },
      },
    });
  });
  await wait();
};
/** Where the page was told to open. */
const opensAt = () => {
  const { scrollTo } = app.root.findAllByType(ScrollView)[0].instance;
  return scrollTo.mock.lastCall[0].y;
};

test('quay lại danh sách dài thì vẫn ở chỗ cũ, mở mới thì từ đầu', async () => {
  const data = sample();
  const first = new Date();
  first.setDate(0);
  // Last month, a day each, newest first.
  const many = Array.from({ length: 28 }, (_, i) => ({
    ...entry('m' + i, 'w2', 'expense' as const, 1000, 'food', 'Món ' + i),
    date: day(first).slice(0, 8) + String(28 - i).padStart(2, '0'),
  }));
  await start(validate({ ...data, entries: [...data.entries, ...many] }));
  await go('Báo cáo', monthName(today));
  const month =
    'Tháng ' + (first.getMonth() + 1) + ' năm ' + first.getFullYear();
  await act(async () =>
    app.root
      .findAll(
        n =>
          typeof n.props.onPress === 'function' &&
          (n.props.accessibilityLabel === month || n.props.label === month),
      )[0]
      .props.onPress(),
  );
  await wait();
  const category = 'Ăn uống, ' + (await titleOf('Ăn uống'));
  await go(category);
  see('Món 3');
  expect(texts()).not.toContain('Món 25');
  for (const y of [900, 1800]) await scroll(y);
  see('Món 25');
  await go('Món 25, ' + (await titleOf('Món 25')), '<');
  see('Món 25');
  expect(opensAt()).toBe(1800);
  // Closed and opened again, it starts over.
  await go('<', category);
  expect(texts()).not.toContain('Món 25');
  expect(opensAt()).toBe(0);
});
/** The rest of what a row says after its title. */
const titleOf = async (title: string) => {
  const row = app.root.find(
    n =>
      typeof n.props.onPress === 'function' &&
      String(n.props.accessibilityLabel).startsWith(title + ', '),
  );
  return String(row.props.accessibilityLabel).slice(title.length + 2);
};

test('báo cáo giữ nguyên loại đang xem sau khi mở một danh mục', async () => {
  const data = sample();
  const pay = entry('e2', 'cash', 'income', 9000000, 'salary', 'Lương tháng');
  await start(validate({ ...data, entries: [...data.entries, pay] }));
  await go('Báo cáo', 'Thu');
  see('Đã thu');
  await go('Lương, ' + (await titleOf('Lương')));
  see('Lương tháng', 'Lương · ' + monthName(day()));
  await go('<');
  see('Đã thu');
  await go('Tổng quan', 'Báo cáo');
  see('Đã chi');
});

test('xóa giao dịch thì xóa ảnh của nó, trừ khi khoản khác còn dùng', async () => {
  const { deleteAttachment } = NativeModules.FinanceDevice;
  const data = sample();
  const photo = (id: string, note: string, attachment: string) => ({
    ...entry(id, 'cash', 'expense' as const, 1000, 'food', note),
    attachment,
  });
  await start(
    validate({
      ...data,
      entries: [
        photo('p1', 'Riêng', 'file:///a/one.jpg'),
        photo('p2', 'Chung', 'file:///a/two.jpg'),
        photo('p3', 'Chung nữa', 'file:///a/two.jpg'),
        ...data.entries,
      ],
    }),
  );
  await go('Giao dịch');
  await go('Riêng, ' + (await titleOf('Riêng')), 'Xóa');
  // Not before it is confirmed.
  expect(deleteAttachment).not.toHaveBeenCalled();
  await go('Xóa');
  expect(last().entries.some(e => e.id === 'p1')).toBe(false);
  expect(deleteAttachment.mock.calls).toEqual([['file:///a/one.jpg']]);
  await go('Chung, ' + (await titleOf('Chung')), 'Xóa', 'Xóa');
  expect(last().entries.some(e => e.id === 'p2')).toBe(false);
  expect(deleteAttachment).toHaveBeenCalledTimes(1);
  await go('Chung nữa, ' + (await titleOf('Chung nữa')), 'Xóa', 'Xóa');
  expect(deleteAttachment).toHaveBeenLastCalledWith('file:///a/two.jpg');
});

test('tên theo tài khoản Google: hủy liên kết thì đi theo, tên tự gõ thì ở lại', async () => {
  const none = { account: null, name: null, last: 0, expired: false };
  const linked = { ...none, account: 'a@b.c', name: 'Minh Anh' };
  let state: typeof none | typeof linked = linked;
  NativeModules.FinanceDrive = {
    state: async () => state,
    backup: async () => state,
    disconnect: async () => {
      state = none;
    },
  };
  try {
    for (const [typed, left] of [
      [undefined, undefined],
      ['Lan', 'Lan'],
    ]) {
      state = linked;
      await start({ ...sample(), profileName: typed });
      await go('Hồ sơ');
      see(typed ?? 'Minh Anh', 'a@b.c');
      await go('Hủy liên kết');
      see('Hủy liên kết Google?');
      await go('Hủy liên kết');
      see('Chưa liên kết');
      const last = mockSaved.pop();
      if (last) expect(last.profileName).toBe(left);
      expect(!!last).toBe(!typed);
    }
  } finally {
    delete NativeModules.FinanceDrive;
  }
});
