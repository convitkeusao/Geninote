import React from 'react';
import { BackHandler, NativeModules, Text, TextInput } from 'react-native';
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
  validate,
} from '../src/domain/domain';

// Goes through the whole app the way a user does, to see that every page opens,
// shows the data it should and leads back to where it was opened from.

NativeModules.FinanceDevice = {
  open: jest.fn(async () => null),
  scheduleDebts: jest.fn(),
  scheduleReminders: jest.fn(),
  notifyBudget: jest.fn(),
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
  await wait();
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
  for (const step of steps) await (step === '<' ? goBack() : press(step));
};
const type = async (field: number, value: string) => {
  await act(async () => {
    app.root.findAllByType(TextInput)[field].props.onChangeText(value);
  });
  await wait();
};
const last = () => mockSaved[mockSaved.length - 1];

test('mở từng màn từ Cá nhân rồi quay lại', async () => {
  await start(sample());
  await go('Cá nhân');
  for (const [name, shown] of [
    ['Ví của tôi', 'Ngân hàng'],
    ['Sổ nợ', 'Tổng họ nợ mình'],
    ['Mục tiêu tiết kiệm', 'Mua xe'],
    ['Báo cáo', 'Ăn uống'],
    ['Cài đặt', 'Giao diện'],
    ['Sửa hồ sơ', 'Lưu'],
  ]) {
    await go(name);
    see(shown);
    await go('<');
    see('Lan', 'Đã ghi chép');
  }
  await go('Cài đặt', 'Dữ liệu & sao lưu', '<', 'Trợ giúp & giới thiệu', '<');
  see('Giao diện');
  await go('<', '<');
  see('Tổng số dư');
});

test('mỗi loại ví có trang riêng', async () => {
  await start(sample());
  await go('Xem ví', 'Ngân hàng');
  see('1.100.000 đ', 'Chuyển tiền');
  await go('<', '<', 'Anh Hùng');
  see('Trả nợ');
  await go('<', 'Cá nhân', 'Mục tiêu tiết kiệm', 'Mua xe', 'Để dành', '<');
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

test('xóa lần chuyển tiền thì bỏ cả hai phía', async () => {
  await start(sample());
  await go('Xem ví', 'Lịch sử chuyển tiền', 'gửi', 'Xóa', 'Xóa');
  expect(last().entries.map(e => e.id)).toEqual(['e1']);
  see('Đã xóa chuyển tiền', 'Chưa chuyển tiền lần nào');
});

test('đang nhập dở thì hỏi trước khi thoát', async () => {
  await start(sample());
  await go('Xem ví', 'Tạo ví mới');
  await type(0, 'Momo');
  await go('<');
  see('Bỏ thay đổi?');
  await go('Bỏ thay đổi');
  see('Các ví');
  expect(mockSaved).toHaveLength(0);
});

test('người mới: tạo ví, ghi khoản đầu tiên rồi vào Trang chủ', async () => {
  await start(initial);
  await go('Tiếp tục', 'Tiếp tục', 'Bắt đầu', 'Để sau');
  await type(0, '500000');
  await go('Hoàn tất');
  see('Bước 1/3');
  await type(0, '45000');
  await go('Lưu');
  see('Bước 2/3');
  await go('Bỏ qua');
  see('Bước 3/3');
  await go('Bỏ qua');
  see('Tổng số dư', '455.000 đ');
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
