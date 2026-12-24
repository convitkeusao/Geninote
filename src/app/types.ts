import type { Budget, Entry, Wallet } from '../domain/domain';

/** Pages opened on top of the tabs; the name is also the page's title. */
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
  | 'Lịch sử'
  | 'Chi tiết';

/** The form that is open, and what it edits. */
export type Edit =
  | { type: 'entry'; item: Entry }
  /** An account, or with a kind a debt or a goal; only those can be new. */
  | { type: 'wallet'; item?: Wallet; kind?: Wallet['kind'] }
  | { type: 'budget'; item?: Budget; month: string };

/** The wallets already chosen when "Chuyển tiền" opens. */
export type TransferEnds = { source?: string; target?: string };
