import React from 'react';
import { upsert, type Wallet } from '../utils';
import { DebtDetailScreen } from '../screens/debts/DebtDetailScreen';
import { GoalDetailScreen } from '../screens/goals/GoalDetailScreen';
import type { AppModel } from '../hooks/useAppModel';

export function WalletDetailPage({
  app,
  wallet,
}: {
  app: AppModel;
  wallet: Wallet;
}) {
  const { d, today, back, save } = app;
  const edit = () => app.setEdit({ type: 'wallet', item: wallet });
  const remove = () => app.removeWallet(wallet);
  if (wallet.kind === 'debt' || wallet.kind === 'lent')
    return (
      <DebtDetailScreen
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
      <GoalDetailScreen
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
