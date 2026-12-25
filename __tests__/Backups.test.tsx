import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import BackupListScreen from '../src/screens/backup/BackupListScreen';
import * as overlays from '../src/components/common/overlays/OverlayHost';
import type { DriveBackup } from '../src/api/driveService';
import { lightTheme, ThemeProvider } from '../src/theme';
import { Text } from '../src/components/common';
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const mine: DriveBackup = {
  id: 'a',
  time: new Date(2026, 11, 20, 9, 5).getTime(),
  wallets: 2,
  entries: 12,
  own: true,
  device: 'Pixel 9',
};
const other = { ...mine, id: 'b', own: false, device: 'Galaxy S24' };
const load = jest.fn();
const restore = jest.fn();
const remove = jest.fn(() => Promise.resolve());
let view: ReactTestRenderer;
const page = (element: React.ReactElement) => (
  <ThemeProvider theme={lightTheme}>{element}</ThemeProvider>
);
const open = () =>
  act(async () => {
    view = create(
      page(
        <BackupListScreen
          load={load}
          last={1}
          busy={false}
          restore={restore}
          remove={remove}
          back={() => {}}
        />,
      ),
    );
  });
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
const rows = () =>
  view.root.findAll(
    x =>
      x.props.accessibilityLabel?.startsWith('20/12/2026, 09:05') &&
      !!x.props.onPress,
  );
beforeEach(() => jest.clearAllMocks());
afterEach(async () => {
  await act(async () => view.unmount());
  jest.restoreAllMocks();
});

test('chia bản của máy này và máy khác, kèm tên máy', async () => {
  load.mockResolvedValue([mine, other]);
  await open();
  expect(words()).toContain(
    'Máy này|20/12/2026, 09:05|2 tài khoản · 12 giao dịch',
  );
  expect(words()).toContain('Galaxy S24 · 2 tài khoản · 12 giao dịch');
});

test('chạm một bản để khôi phục, hoặc xóa sau khi xác nhận', async () => {
  const choose = jest.spyOn(overlays, 'choose').mockImplementation(() => {});
  const confirm = jest
    .spyOn(overlays, 'confirmDelete')
    .mockImplementation(() => {});
  jest.spyOn(overlays, 'notify').mockImplementation(() => {});
  load.mockResolvedValue([mine]);
  await open();
  act(() => rows()[0].props.onPress());
  const sheet = choose.mock.calls[0][0];
  sheet.set('restore');
  expect(restore).toHaveBeenCalledWith(mine);
  sheet.set('delete');
  expect(remove).not.toHaveBeenCalled();
  load.mockResolvedValue([]);
  await act(async () => confirm.mock.calls[0][1]());
  expect(remove).toHaveBeenCalledWith('a');
  expect(words()).toContain('Chưa có bản sao lưu nào');
});

test('không tải được thì báo lý do và cho thử lại', async () => {
  load.mockRejectedValueOnce({ code: 'NETWORK' });
  await open();
  expect(words()).toContain('Không kết nối được Google');
  load.mockResolvedValue([mine]);
  const again = view.root.findAll(
    x => x.props.title === 'Thử lại' && !!x.props.onPress,
  )[0];
  await act(async () => again.props.onPress());
  expect(words()).toContain('20/12/2026, 09:05');
});
