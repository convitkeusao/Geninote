import React from 'react';
import { StyleSheet } from 'react-native';
import { EmptyState, Header, PageScroll } from '../../components';
import { BudgetDetail, Budgets } from '../../features/budgets';
import { Backups } from '../../features/backup';
import { DebtBook } from '../../features/debts';
import { EntryDetail, ReceiptImage } from '../../features/entries';
import { Goals } from '../../features/goals';
import { Settings } from '../../features/profile';
import { Reports } from '../../features/reports';
import { Transfer, Wallets } from '../../features/wallets';
import type { AppModel } from '../hooks/useAppModel';
import type { Screen } from '../types';
import { HistoryPage } from './HistoryPage';
import { HomePage } from './HomePage';
import { MovePage } from './MovePage';
import { ProfilePage } from './ProfilePage';
import { WalletPage } from './WalletPage';

export type PinSwitch = { enabled: boolean; toggle?: () => void };
const tabScreens: (Screen | undefined)[] = [undefined, 'Lịch sử', 'Báo cáo'];

/** The page on top, or the tab itself when no page is open. */
export function Page({ app, pin }: { app: AppModel; pin: PinSwitch }) {
  const { d, today, month, derived, screen, back, go, setEdit, backup } = app;
  const { drive } = backup;
  // For a page whose subject was just deleted.
  const gone = (
    <>
      <Header back={back} />
      <EmptyState title="Không còn nữa" />
    </>
  );
  const entry = d.entries.find(x => x.id === app.entryId);
  switch (screen ?? tabScreens[app.tab]) {
    case 'Lịch sử':
      return <HistoryPage app={app} />;
    case 'Chi tiết':
      return entry ? (
        <EntryDetail
          entry={entry}
          wallet={app.walletName(entry)}
          back={back}
          edit={() => setEdit({ type: 'entry', item: entry })}
          openImage={() => go('Ảnh đính kèm')}
          remove={() => app.removeEntry(entry)}
        />
      ) : (
        gone
      );
    case 'Ảnh đính kèm':
      return entry?.attachment ? (
        <>
          <Header title="Ảnh đính kèm" back={back} />
          <PageScroll>
            <ReceiptImage
              uri={entry.attachment}
              style={s.receipt}
              resizeMode="contain"
            />
          </PageScroll>
        </>
      ) : (
        gone
      );
    case 'Báo cáo':
      return (
        <Reports
          entries={derived.entries}
          view={app.report}
          setView={app.setReport}
          today={today}
          menu={() => app.setMenu(true)}
          history={app.openHistory}
        />
      );
    case 'Ngân sách':
      return (
        <Budgets
          d={d}
          date={app.budgetDate}
          setDate={app.setBudgetDate}
          today={today}
          back={back}
          add={() => setEdit({ type: 'budget', month })}
          open={budget => app.openBudget(budget.id)}
        />
      );
    case 'Chi tiết ngân sách': {
      const budget = d.budgets.find(b => b.id === app.budgetId);
      return budget ? (
        <BudgetDetail
          data={d}
          budget={budget}
          today={today}
          back={back}
          edit={() =>
            setEdit({ type: 'budget', item: budget, month: budget.month })
          }
          remove={() => app.removeBudget(budget)}
          openEntry={app.openEntry}
        />
      ) : (
        gone
      );
    }
    case 'Tài khoản':
      return (
        <Wallets
          d={d}
          back={back}
          edit={wallet => setEdit({ type: 'wallet', item: wallet })}
        />
      );
    case 'Chi tiết ví': {
      const wallet = d.wallets.find(w => w.id === app.walletId);
      return wallet ? <WalletPage app={app} wallet={wallet} /> : gone;
    }
    case 'Chuyển tiền':
      return (
        <Transfer
          data={d}
          {...app.transferEnds}
          back={back}
          save={(value, message) =>
            void app.save(value, true, app.closeWith(message))
          }
        />
      );
    case 'Chi tiết chuyển tiền':
      return <MovePage app={app} gone={gone} />;
    case 'Sổ nợ':
      return (
        <DebtBook
          data={d}
          today={today}
          side={app.debtSide}
          setSide={app.setDebtSide}
          back={back}
          open={wallet => app.openWallet(wallet.id)}
          add={() => setEdit({ type: 'wallet', kind: app.debtSide })}
        />
      );
    case 'Mục tiêu':
      return (
        <Goals
          data={d}
          today={today}
          back={back}
          open={wallet => app.openWallet(wallet.id)}
          add={() => setEdit({ type: 'wallet', kind: 'goal' })}
        />
      );
    case 'Cài đặt':
      return (
        <Settings
          theme={
            d.themeMode === 'system' ? 'Theo thiết bị' : d.dark ? 'Tối' : 'Sáng'
          }
          chooseTheme={app.chooseTheme}
          pin={pin.toggle && { on: pin.enabled, toggle: pin.toggle }}
          back={back}
        />
      );
    case 'Hồ sơ':
      return <ProfilePage app={app} />;
    case 'Các bản sao lưu':
      return (
        <Backups
          load={drive.backups}
          last={drive.last}
          busy={drive.busy}
          restore={chosen => backup.askRestore(chosen, 'Khôi phục dữ liệu?')}
          remove={drive.remove}
          back={back}
        />
      );
    default:
      return <HomePage app={app} />;
  }
}

const s = StyleSheet.create({
  receipt: { flex: 1, width: '100%', minHeight: 400, marginTop: 8 },
});
