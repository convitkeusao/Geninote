import React from 'react';
import { AppState, NativeModules } from 'react-native';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { initial, type Data } from '../src/utils';
import {
  backupSize,
  backupTime,
  driveProblem,
  type DriveState,
} from '../src/api/driveService';
import { useDrive } from '../src/hooks/useDrive';
import {
  FoundBackup,
  SignInScreen,
} from '../src/screens/onboarding/SignInScreen';
import { lightTheme, ThemeProvider } from '../src/theme';
import { Button, PressableBase } from '../src/components/common';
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
  expect(native.backup).toHaveBeenCalledWith(JSON.stringify(newer), 1, 0, true);
  await act(async () => tree.unmount());
});

test('tự sao lưu lỗi mạng thì thử lại khi quay lại app, xong rồi thì thôi', async () => {
  const listeners = new Set<(state: string) => void>();
  const spy = jest
    .spyOn(AppState, 'addEventListener')
    .mockImplementation((_, on) => {
      listeners.add(on as (state: string) => void);
      return { remove: () => listeners.delete(on as never) } as never;
    });
  const comeBack = () => act(async () => listeners.forEach(on => on('active')));
  const tree = await mount(connected, ready);
  native.backup.mockRejectedValueOnce({ code: 'NETWORK' });
  await comeBack();
  expect(native.backup).not.toHaveBeenCalled();
  await act(async () => jest.advanceTimersByTime(6000));
  expect(native.backup).toHaveBeenCalledTimes(1);
  await comeBack();
  expect(native.backup).toHaveBeenCalledTimes(2);
  await comeBack();
  expect(native.backup).toHaveBeenCalledTimes(2);
  await act(async () => tree.unmount());
  expect(listeners.size).toBe(0);
  spy.mockRestore();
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
  expect(backupSize({ wallets: 3, entries: 245 })).toBe(
    '3 tài khoản · 245 giao dịch',
  );
});

test('màn đăng nhập khóa nút khi đang kết nối', async () => {
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(
      <ThemeProvider theme={lightTheme}>
        <SignInScreen busy google={jest.fn()} skip={jest.fn()} />
      </ThemeProvider>,
    );
  });
  await act(async () => jest.advanceTimersByTime(1000));
  const output = JSON.stringify(tree.toJSON());
  expect(output).toContain('Đang kết nối…');
  expect(output).not.toContain('"Tiếp tục với Google"');
  await act(async () => tree.unmount());
});

test('trang dữ liệu cũ: hiện bản sao lưu, hai nút đúng việc, khóa khi đang tải', async () => {
  let tree!: ReactTestRenderer;
  const fresh = jest.fn();
  const restore = jest.fn();
  const page = (busy: boolean) => (
    <ThemeProvider theme={lightTheme}>
      <FoundBackup
        when="18/12/2026, 09:05"
        wallets={3}
        entries={245}
        busy={busy}
        fresh={fresh}
        restore={restore}
      />
    </ThemeProvider>
  );
  await act(async () => {
    tree = create(page(false));
  });
  await act(async () => jest.advanceTimersByTime(1000));
  const output = JSON.stringify(tree.toJSON());
  for (const text of [
    'Tìm thấy dữ liệu cũ',
    '18/12/2026, 09:05',
    '"3"',
    '"245"',
  ])
    expect(output).toContain(text);
  const button = (label: string) =>
    tree.root.findAllByType(Button).find(x => x.props.title === label)!;
  await act(async () => button('Khôi phục').props.onPress());
  expect(restore).toHaveBeenCalledTimes(1);
  expect(fresh).not.toHaveBeenCalled();
  await act(async () => button('Bắt đầu mới').props.onPress());
  expect(fresh).toHaveBeenCalledTimes(1);
  await act(async () => tree.update(page(true)));
  expect(
    button('Đang khôi phục…').findByType(PressableBase).props.disabled,
  ).toBe(true);
  expect(button('Bắt đầu mới').findByType(PressableBase).props.disabled).toBe(
    true,
  );
  await act(async () => tree.unmount());
});
