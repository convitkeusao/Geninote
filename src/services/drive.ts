import { useCallback, useEffect, useState } from 'react';
import { AppState, NativeModules } from 'react-native';
import { Data, day, dayName, pretty, transactions } from '../domain/domain';

// Backups in the app's hidden folder on Google Drive; the work is done in Drive.kt.

export type DriveState = {
  /** The connected Gmail address. */
  account: string | null;
  /** The person's name on Google, once known. */
  name: string | null;
  /** Time of the last backup from this phone, 0 when there is none. */
  last: number;
  /** Google wants the user to allow access again. */
  expired: boolean;
};
export type DriveBackup = {
  id: string;
  time: number;
  wallets: number;
  entries: number;
  /** Made by this install of the app. */
  own: boolean;
  /** The phone's model, empty for older backups. */
  device: string;
};
const none: DriveState = {
  account: null,
  name: null,
  last: 0,
  expired: false,
};
const native = () => NativeModules.FinanceDrive;

/** What went wrong, as a title and a way forward. Undefined: the user backed out. */
export function driveProblem(
  error: unknown,
): [title: string, message: string] | undefined {
  const code = (error as { code?: string })?.code;
  switch (code) {
    case 'CANCELLED':
      return undefined;
    case 'DENIED':
      return [
        'Chưa có quyền dùng Google Drive',
        'Hãy thử lại và đánh dấu ô cho phép lưu dữ liệu của ứng dụng.',
      ];
    case 'NETWORK':
      return ['Không kết nối được Google', 'Kiểm tra mạng rồi thử lại.'];
    case 'AUTH':
      return ['Cần đăng nhập lại Google', 'Quyền truy cập đã hết hạn.'];
    case 'FULL':
      return ['Google Drive đã đầy', 'Dọn bớt dung lượng rồi sao lưu lại.'];
    case 'GONE':
      return ['Bản sao lưu không còn', 'Hãy chọn một bản khác.'];
    case 'SETUP':
      return [
        'Google chưa nhận ra ứng dụng',
        'Kiểm tra API Google Drive, tên gói và mã SHA-1 trên Google Cloud.',
      ];
    default:
      return ['Google Drive gặp lỗi', 'Mã lỗi: ' + (code || 'không rõ') + '.'];
  }
}

/** "Hôm nay, 14:05" */
export function backupTime(time: number, today = day()) {
  const at = new Date(time);
  const clock = [at.getHours(), at.getMinutes()]
    .map(n => String(n).padStart(2, '0'))
    .join(':');
  const date = day(at);
  const name = dayName(date, today);
  return (name.startsWith('Hôm') ? name : pretty(date)) + ', ' + clock;
}

export const backupSize = (b: { wallets: number; entries: number }) =>
  b.wallets + ' tài khoản · ' + b.entries + ' giao dịch';

/**
 * The connection and its actions. Each action rejects with an error for driveProblem.
 * After a change the data is backed up by itself.
 */
export function useDrive(data?: Data) {
  const [state, setState] = useState(none);
  const [busy, setBusy] = useState(false);
  const available = !!native();
  const refresh = useCallback(async () => {
    if (native()) setState(await native().state());
  }, []);
  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  const upload = useCallback(
    (value: Data, auto: boolean): Promise<DriveState> =>
      native().backup(
        JSON.stringify(value),
        value.wallets.filter(w => !w.kind).length,
        transactions(value).length,
        auto,
      ),
    [],
  );
  const { account } = state;
  useEffect(() => {
    if (!account || !data?.ready) return;
    let failed = false;
    const run = () => {
      failed = false;
      upload(data, true).then(setState, () => {
        failed = true;
        refresh().catch(() => {});
      });
    };
    // Wait for a pause, so a run of quick entries makes one backup.
    const timer = setTimeout(run, 5000);
    // One that failed, such as without a network, is tried again on coming back to the app.
    const sub = AppState.addEventListener('change', now => {
      if (now === 'active' && failed) run();
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [account, data, upload, refresh]);

  const during = useCallback(
    async <V>(job: () => Promise<V>) => {
      setBusy(true);
      try {
        return await job();
      } finally {
        setBusy(false);
        refresh().catch(() => {});
      }
    },
    [refresh],
  );
  // Kept the same between renders, because the list of backups loads with it.
  const backups = useCallback(
    () => during<DriveBackup[]>(() => native().backups()),
    [during],
  );
  return {
    ...state,
    available,
    busy,
    connect: () => during<DriveBackup[]>(() => native().connect()),
    backups,
    remove: (id: string) => during<null>(() => native().remove(id)),
    read: (id: string) => during<string>(() => native().read(id)),
    backup: (value: Data) => during(() => upload(value, false)),
    disconnect: () => during<null>(() => native().disconnect()),
  };
}
