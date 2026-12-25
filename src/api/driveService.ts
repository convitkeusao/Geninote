import { NativeModules } from 'react-native';
import { day, dayName, pretty, transactions, type Data } from '../utils';

export type DriveState = {
  account: string | null;
  name: string | null;
  last: number;
  expired: boolean;
};
export type DriveBackup = {
  id: string;
  time: number;
  wallets: number;
  entries: number;
  own: boolean;
  device: string;
};
const native = () => NativeModules.FinanceDrive;

export const driveService = {
  available: () => !!native(),
  state: (): Promise<DriveState> => native().state(),
  connect: (): Promise<DriveBackup[]> => native().connect(),
  disconnect: (): Promise<null> => native().disconnect(),
  backups: (): Promise<DriveBackup[]> => native().backups(),
  read: (id: string): Promise<string> => native().read(id),
  remove: (id: string): Promise<null> => native().remove(id),
  backup: (value: Data, auto: boolean): Promise<DriveState> =>
    native().backup(
      JSON.stringify(value),
      value.wallets.filter(w => !w.kind).length,
      transactions(value).length,
      auto,
    ),
};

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
