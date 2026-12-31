import React from 'react';
import { notifyDone } from '../components/common/overlays/OverlayHost';
import { plain } from '../utils';
import { withEntry } from '../utils/financeData';
import { BudgetFormScreen } from '../screens/budgets/BudgetFormScreen';
import {
  DebtFormScreen,
  debtDraft,
  newDebt,
} from '../screens/debts/DebtFormScreen';
import { saveDebt } from '../utils/debts';
import { TransactionFormScreen } from '../screens/transactions/TransactionFormScreen';
import { GoalFormScreen } from '../screens/goals/GoalFormScreen';
import { WalletFormScreen } from '../screens/wallets/WalletFormScreen';
import type { AppModel } from '../hooks/useAppModel';
import type { Edit } from './routes';

export function FormSwitch({ app, edit }: { app: AppModel; edit: Edit }) {
  const { d, today, back, save } = app;
  if (edit.type === 'entry')
    return (
      <TransactionFormScreen
        d={d}
        entry={edit.item}
        back={back}
        save={entry =>
          void save(withEntry(d, entry), true, () =>
            notifyDone('Đã lưu giao dịch'),
          )
        }
      />
    );
  if (edit.type === 'budget')
    return (
      <BudgetFormScreen
        data={d}
        budget={edit.item}
        month={edit.month}
        today={today}
        back={back}
        save={value =>
          void save(value, true, () => {
            if (!edit.item) app.setBudgetDate(today);
            notifyDone('Đã lưu');
          })
        }
      />
    );
  const { item } = edit;
  const kind = item?.kind ?? edit.kind;
  if (kind === 'goal')
    return (
      <GoalFormScreen
        data={d}
        goal={item}
        today={today}
        back={back}
        save={value => void save(value)}
      />
    );
  if (kind === 'debt' || kind === 'lent')
    return (
      <DebtFormScreen
        title={
          (item ? 'Sửa ' : 'Ghi ') + (kind === 'debt' ? 'đi vay' : 'cho vay')
        }
        data={d}
        start={item ? debtDraft(d, item) : newDebt(kind, 'cash')}
        back={back}
        done={draft => {
          app.setDebtSide(draft.kind);
          void save(saveDebt(d, draft, item));
        }}
      />
    );
  if (!item) return null;
  const extra = !['cash', 'online'].includes(item.id) && plain(d).length > 2;
  return (
    <WalletFormScreen
      d={d}
      wallet={item}
      back={back}
      save={value => void save(value)}
      remove={extra ? () => app.removeWallet(item) : undefined}
    />
  );
}
