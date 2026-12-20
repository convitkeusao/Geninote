import type { Budget, Entry, Wallet } from '../domain/domain';

/** Pages opened on top of the tabs; the name is also the page's title. */
export type Screen =
  | 'Trợ giúp & giới thiệu'
  | 'Chi tiết ngân sách'
  | 'Chuyển tiền'
  | 'Cài đặt'
  | 'Dữ liệu'
  | 'Các bản sao lưu'
  | 'Chi tiết ví'
  | 'Ảnh đính kèm'
  | 'Lịch sử chuyển tiền'
  | 'Chi tiết chuyển tiền'
  | 'Sửa hồ sơ'
  | 'Sổ nợ'
  | 'Nhập sổ nợ'
  | 'Mục tiêu'
  | 'Ví của tôi'
  | 'Ngân sách'
  | 'Báo cáo'
  | 'Lịch sử'
  | 'Thông báo'
  | 'Chi tiết';

/** The form that is open, and what it edits. */
export type Edit =
  // camera: open the camera straight away to photograph a receipt.
  | { type: 'entry'; item: Entry; camera?: boolean }
  | { type: 'wallet'; item?: Wallet; kind?: Wallet['kind'] }
  | { type: 'budget'; item?: Budget; month: string };

/** The wallets already chosen when "Chuyển tiền" opens. */
export type TransferEnds = { source?: string; target?: string };
