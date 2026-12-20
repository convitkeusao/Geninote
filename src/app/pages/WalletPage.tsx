import React from 'react';
import { notify } from '../../components/overlays/Overlays';
import { upsert, type Wallet } from '../../domain/domain';
import { DebtDetail, setReminder } from '../../features/debts';
import { GoalDetail } from '../../features/goals';
import { WalletDetail } from '../../features/wallets';
import type { AppModel } from '../hooks/useAppModel';

/** One wallet; debts and goals are wallets too, each with a page of its own. */
export function WalletPage({ app, wallet }: { app: AppModel; wallet: Wallet }) {
  const { d, today, back, save, paging } = app;
  const edit = () => app.setEdit({ type: 'wallet', item: wallet });
  if (wallet.kind === 'debt' || wallet.kind === 'lent')
    return (
      <DebtDetail
        data={d}
        wallet={wallet}
        today={today}
        back={back}
        edit={edit}
        remove={() => app.removeWallet(wallet.id, 'Đã xóa khoản nợ')}
        repay={() =>
          app.openTransfer(
            wallet.kind === 'debt'
              ? { target: wallet.id }
              : { source: wallet.id },
          )
        }
        setDue={due =>
          void save(
            { ...d, wallets: upsert(d.wallets, { ...wallet, due }) },
            false,
          )
        }
        remind={d.dueNotices !== false && !d.silent?.includes(wallet.id)}
        setRemind={on =>
          d.dueNotices === false
            ? notify('Nhắc hạn nợ đang tắt', 'Bật lại trong Thông báo.')
            : void save(setReminder(d, wallet.id, on), false)
        }
        openEntry={app.openEntryOrMove}
      />
    );
  if (wallet.kind === 'goal')
    return (
      <GoalDetail
        data={d}
        goal={wallet}
        today={today}
        back={back}
        edit={edit}
        remove={() => app.removeWallet(wallet.id, 'Đã xóa mục tiêu')}
        move={app.setGoalMove}
        openEntry={app.openEntryOrMove}
      />
    );
  const moves = d.entries
    .filter(e => e.wallet === wallet.id)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const whole = paging.shown >= moves.length;
  if (!whole) paging.hasMore.current = true;
  return (
    <WalletDetail
      d={d}
      wallet={wallet}
      entries={moves.slice(0, paging.shown)}
      whole={whole}
      today={today}
      back={back}
      edit={edit}
      transfer={() => app.openTransfer({ source: wallet.id })}
      openEntry={app.openEntryOrMove}
    />
  );
}
