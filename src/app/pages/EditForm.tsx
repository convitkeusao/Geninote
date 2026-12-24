import React from 'react';
import { notifyDone } from '../../components/overlays/Overlays';
import { plain } from '../../domain/domain';
import { withEntry } from '../../domain/finance';
import { BudgetForm } from '../../features/budgets';
import { DebtForm, debtDraft, newDebt, saveDebt } from '../../features/debts';
import { EntryForm } from '../../features/entries';
import { GoalForm } from '../../features/goals';
import { WalletForm } from '../../features/wallets';
import type { AppModel } from '../hooks/useAppModel';
import type { Edit } from '../types';

/** The form to add or change an entry, a budget, a wallet, a goal or a debt. */
export function EditForm({ app, edit }: { app: AppModel; edit: Edit }) {
  const { d, today, back, save } = app;
  if (edit.type === 'entry')
    return (
      <EntryForm
        d={d}
        entry={edit.item}
        back={back}
        save={entry => void save(withEntry(d, entry))}
      />
    );
  if (edit.type === 'budget')
    return (
      <BudgetForm
        data={d}
        budget={edit.item}
        month={edit.month}
        today={today}
        back={back}
        save={value =>
          void save(value, true, () => {
            // A new one is for this month, so show it there.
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
      <GoalForm
        data={d}
        goal={item}
        today={today}
        back={back}
        save={value => void save(value)}
      />
    );
  if (kind === 'debt' || kind === 'lent')
    return (
      <DebtForm
        title={item ? 'Sửa khoản nợ' : 'Thêm khoản nợ'}
        fixed={!!item}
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
  // Cash and one more always stay; older versions could make others.
  const extra = !['cash', 'online'].includes(item.id) && plain(d).length > 2;
  return (
    <WalletForm
      d={d}
      wallet={item}
      back={back}
      save={value => void save(value)}
      remove={extra ? () => app.removeWallet(item) : undefined}
    />
  );
}
