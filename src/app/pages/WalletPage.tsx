import React from 'react';
import { upsert, type Wallet } from '../../domain/domain';
import { DebtDetail } from '../../features/debts';
import { GoalDetail } from '../../features/goals';
import type { AppModel } from '../hooks/useAppModel';

/** The page of a debt or a goal; both are kept as wallets. */
export function WalletPage({ app, wallet }: { app: AppModel; wallet: Wallet }) {
  const { d, today, back, save } = app;
  const edit = () => app.setEdit({ type: 'wallet', item: wallet });
  const remove = () => app.removeWallet(wallet);
  if (wallet.kind === 'debt' || wallet.kind === 'lent')
    return (
      <DebtDetail
        data={d}
        wallet={wallet}
        today={today}
        back={back}
        edit={edit}
        remove={remove}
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
        remove={remove}
        put={() => app.openTransfer({ target: wallet.id })}
        take={() => app.openTransfer({ source: wallet.id })}
        openEntry={app.openEntryOrMove}
      />
    );
  return null;
}
