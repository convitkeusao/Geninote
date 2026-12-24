import { NativeModules } from 'react-native';
import {
  confirmDelete,
  notify,
  notifyDone,
} from '../../components/overlays/Overlays';
import type { Budget, Data, Entry, Wallet } from '../../domain/domain';
import { ownPhotos, withoutBudget, withoutEntries } from '../../domain/finance';
import { isStart, withoutWallet } from '../../features/debts';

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

/** Everything that can be deleted, each after one question. */
export function removals(
  d: Data,
  save: (
    changed: Data,
    exit: boolean,
    saved: () => void,
    failed: string,
  ) => unknown,
  /** The page of what is gone. */
  closePage: () => void,
) {
  const remove = (
    what: string,
    changed: () => Data,
    { note, after = closePage }: { note?: string; after?: () => void } = {},
  ) =>
    confirmDelete(
      'Xóa ' + what + ' này?',
      () =>
        void save(
          changed(),
          true,
          () => {
            after();
            notifyDone('Đã xóa ' + what);
          },
          'Chưa xóa được',
        ),
      note,
    );
  return {
    removeEntry: ({ id }: Entry) =>
      remove('giao dịch', () => withoutEntries(d, [id]), {
        // Saving already closes the page of an entry.
        after: () => {
          // Only now that the entry is gone for certain.
          for (const uri of ownPhotos(d, [id]))
            NativeModules.FinanceDevice.deleteAttachment(uri);
        },
      }),
    /** Both halves of money moved; "name" is such as "Trả nợ". */
    removeMove: (halves: Entry[], name: string) =>
      remove(
        'lần ' + name.toLowerCase(),
        () =>
          withoutEntries(
            d,
            halves.map(e => e.id),
          ),
        { note: back },
      ),
    /** One that already moved money stays, or its entries would have no wallet. */
    removeWallet: (wallet: Wallet) => {
      const { what, why } = wallets[wallet.kind ?? 'account'];
      const own = d.entries.filter(e => e.wallet === wallet.id);
      if (own.some(e => !isStart(e, wallet)))
        return notify('Không thể xóa ' + what + ' này', why);
      remove(what, () => withoutWallet(d, wallet.id), {
        // What a debt began with goes back to its account.
        note: own.length ? back : undefined,
        // An account has a form and no page of its own.
        after: wallet.kind ? closePage : () => {},
      });
    },
    removeBudget: (budget: Budget) =>
      remove('ngân sách', () => withoutBudget(d, budget), {
        note: 'Các khoản chi đã ghi vẫn được giữ nguyên.',
      }),
  };
}
