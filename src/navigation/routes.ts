import type { Budget, Entry, Wallet } from '../utils';

export type Screen =
  | 'Chi tiết ngân sách'
  | 'Chuyển tiền'
  | 'Cài đặt'
  | 'Các bản sao lưu'
  | 'Chi tiết ví'
  | 'Ảnh đính kèm'
  | 'Chi tiết chuyển tiền'
  | 'Hồ sơ'
  | 'Sổ nợ'
  | 'Mục tiêu'
  | 'Tài khoản'
  | 'Ngân sách'
  | 'Báo cáo'
  | 'Sao kê'
  | 'Lịch sử'
  | 'Chi tiết';

export type Edit =
  | { type: 'entry'; item: Entry }
  | { type: 'wallet'; item?: Wallet; kind?: Wallet['kind'] }
  | { type: 'budget'; item?: Budget; month: string };

export type TransferEnds = { source?: string; target?: string };
