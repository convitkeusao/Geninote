import React from 'react';
import { NativeModules } from 'react-native';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider } from 'react-native-paper';
import { initial, type Data } from '../src/domain/domain';
import {
  backupSize,
  backupTime,
  driveProblem,
  useDrive,
  type DriveState,
} from '../src/services/drive';
import { FoundBackup, SignIn } from '../src/features/onboarding/screens/SignIn';
import { lightTheme } from '../src/theme';
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const connected: DriveState = {
  account: 'a@b.c',
  name: null,
  last: 0,
  expired: false,
};
const native = {
  state: jest.fn(),
  connect: jest.fn(),
  backup: jest.fn(),
};
NativeModules.FinanceDrive = native;
const ready: Data = {
  ...initial,
  ready: true,
  wallets: [
    initial.wallets[0],
    { ...initial.wallets[0], id: 'n', name: 'Nam', kind: 'lent' },
  ],
};

let drive: ReturnType<typeof useDrive>;
function Probe({ data }: { data?: Data }) {
  drive = useDrive(data);
  return null;
}
beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  native.backup.mockResolvedValue(connected);
});
afterEach(() => jest.useRealTimers());

async function mount(state: DriveState, data?: Data) {
  native.state.mockResolvedValue(state);
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(<Probe data={data} />);
  });
  return tree;
}

test('chưa kết nối thì không gửi gì lên mạng', async () => {
  const tree = await mount({ ...connected, account: null }, ready);
  await act(async () => jest.advanceTimersByTime(60000));
  expect(native.backup).not.toHaveBeenCalled();
  await act(async () => tree.unmount());
});

test('sửa nhiều lần liền nhau chỉ tự sao lưu một lần, bản mới nhất', async () => {
  const tree = await mount(connected, ready);
  await act(async () => jest.advanceTimersByTime(3000));
  const newer = { ...ready, profileName: 'Việt' };
  await act(async () => tree.update(<Probe data={newer} />));
  await act(async () => jest.advanceTimersByTime(6000));
  expect(native.backup).toHaveBeenCalledTimes(1);
  // A debt is not counted as a wallet.
  expect(native.backup).toHaveBeenCalledWith(JSON.stringify(newer), 1, 0, true);
  await act(async () => tree.unmount());
});

test('chưa thiết lập xong thì không sao lưu dữ liệu trống', async () => {
  const tree = await mount(connected, { ...ready, ready: false });
  await act(async () => jest.advanceTimersByTime(60000));
  expect(native.backup).not.toHaveBeenCalled();
  await act(async () => tree.unmount());
});

test('kết nối lỗi thì hết trạng thái chờ và báo lỗi', async () => {
  const tree = await mount({ ...connected, account: null });
  native.connect.mockRejectedValue({ code: 'NETWORK' });
  let error: unknown;
  await act(async () => {
    await drive.connect().catch(e => (error = e));
  });
  expect(drive.busy).toBe(false);
  expect(driveProblem(error)![0]).toBe('Không kết nối được Google');
  await act(async () => tree.unmount());
});

test('người dùng tự thoát thì không báo lỗi, lỗi lạ thì hiện mã', () => {
  expect(driveProblem({ code: 'CANCELLED' })).toBeUndefined();
  expect(driveProblem({ code: 'GOOGLE_8' })![1]).toContain('GOOGLE_8');
});

test('giờ và cỡ của bản sao lưu', () => {
  const at = new Date(2026, 11, 18, 9, 5).getTime();
  expect(backupTime(at, '2026-12-18')).toBe('Hôm nay, 09:05');
  expect(backupTime(at, '2026-12-22')).toBe('18/12/2026, 09:05');
  expect(backupSize({ wallets: 3, entries: 245 })).toBe('3 ví · 245 giao dịch');
});

test('màn đăng nhập khóa nút khi đang kết nối, hộp dữ liệu cũ đủ hai lựa chọn', async () => {
  let tree!: ReactTestRenderer;
  const go = jest.fn();
  await act(async () => {
    tree = create(
      <PaperProvider theme={lightTheme}>
        <SignIn busy google={go} skip={go} />
        <FoundBackup
          when="18/12/2026, 09:05"
          size="3 ví · 245 giao dịch"
          busy={false}
          fresh={go}
          restore={go}
        />
      </PaperProvider>,
    );
  });
  await act(async () => jest.advanceTimersByTime(1000));
  const output = JSON.stringify(tree.toJSON());
  for (const text of [
    'Đang kết nối…',
    'Tìm thấy dữ liệu cũ',
    'Sao lưu lúc 18/12/2026, 09:05',
    'Bắt đầu mới',
    'Khôi phục',
  ])
    expect(output).toContain(text);
  // The heading starts with the same words, so match the whole button label.
  expect(output).not.toContain('"Tiếp tục với Google"');
  await act(async () => tree.unmount());
});
