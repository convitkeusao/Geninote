import { dropPhotos } from '../api/photoService';
import {
  confirmDelete,
  notify,
  notifyDone,
} from '../components/common/overlays/OverlayHost';
import type { Budget, Data, Entry, Wallet } from '../utils';
import {
  unusedPhotos,
  withoutBudget,
  withoutEntries,
} from '../utils/financeData';
import { isStart, withoutWallet } from '../utils/debts';

const debt = {
  what: 'khoản nợ',
  why: 'Hãy xóa các lần trả, vay thêm trước.',
};
const wallets = {
  account: {
    what: 'tài khoản',
    why: 'Hãy xóa các giao dịch của tài khoản này trước.',
  },
  debt,
  lent: debt,
  goal: {
    what: 'mục tiêu',
    why: 'Hãy xóa các lần để dành và rút ra trước.',
  },
};
const back = 'Số dư sẽ trở về như trước.';

export function deleteActions(
  d: Data,
  save: (
    changed: Data,
    exit: boolean,
    saved: () => void,
    failed: string,
  ) => unknown,
  closePage: () => void,
) {
  const remove = (
    what: string,
    changed: () => Data,
    { note, after = closePage }: { note?: string; after?: () => void } = {},
  ) =>
    confirmDelete(
      'Xóa ' + what + ' này?',
      () => {
        const next = changed();
        void save(
          next,
          true,
          () => {
            after();
            dropPhotos(unusedPhotos(d, next));
            notifyDone('Đã xóa ' + what);
          },
          'Chưa xóa được',
        );
      },
      note,
    );
  return {
    removeEntry: ({ id }: Entry) =>
      remove('giao dịch', () => withoutEntries(d, [id]), { after: () => {} }),
    removeMove: (halves: Entry[], name: string) => {
      const ids = halves.map(e => e.id);
      remove('lần ' + name.toLowerCase(), () => withoutEntries(d, ids), {
        note: back,
      });
    },
    removeWallet: (wallet: Wallet) => {
      const { what, why } = wallets[wallet.kind ?? 'account'];
      const own = d.entries.filter(e => e.wallet === wallet.id);
      if (own.some(e => !isStart(e, wallet)))
        return notify('Không thể xóa ' + what + ' này', why);
      remove(what, () => withoutWallet(d, wallet.id), {
        note: own.length ? back : undefined,
        after: wallet.kind ? closePage : () => {},
      });
    },
    removeBudget: (budget: Budget) =>
      remove('ngân sách', () => withoutBudget(d, budget), {
        note: 'Các khoản chi đã ghi vẫn được giữ nguyên.',
      }),
  };
}
