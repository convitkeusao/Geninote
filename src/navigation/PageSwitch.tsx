import React from 'react';
import { StyleSheet } from 'react-native';
import { EmptyState, Header, PageScroll } from '../components/common';
import { BudgetDetailScreen } from '../screens/budgets/BudgetDetailScreen';
import BudgetListScreen from '../screens/budgets/BudgetListScreen';
import BackupListScreen from '../screens/backup/BackupListScreen';
import { DebtListScreen } from '../screens/debts/DebtListScreen';
import { TransactionDetailScreen } from '../screens/transactions/TransactionDetailScreen';
import { ReceiptImage } from '../components/transactions/ReceiptImage';
import { GoalListScreen } from '../screens/goals/GoalListScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';
import { ReportsScreen } from '../screens/reports/ReportsScreen';
import { StatementScreen } from '../screens/statement/StatementScreen';
import TransferScreen from '../screens/wallets/TransferScreen';
import { WalletListScreen } from '../screens/wallets/WalletListScreen';
import type { AppModel } from '../hooks/useAppModel';
import type { Screen } from './routes';
import { TransactionListPage } from './TransactionListPage';
import { HomePage } from './HomePage';
import { TransferDetailPage } from './TransferDetailPage';
import { ProfilePage } from './ProfilePage';
import { WalletDetailPage } from './WalletDetailPage';

export type PinSwitch = { enabled: boolean; toggle?: () => void };
const tabScreens: (Screen | undefined)[] = [undefined, 'Lịch sử', 'Báo cáo'];

export function PageSwitch({ app, pin }: { app: AppModel; pin: PinSwitch }) {
  const { d, today, month, derived, screen, back, go, setEdit, backup } = app;
  const { drive } = backup;
  const gone = (
    <>
      <Header back={back} />
      <EmptyState title="Không còn nữa" />
    </>
  );
  const entry = d.entries.find(x => x.id === app.entryId);
  switch (screen ?? tabScreens[app.tab]) {
    case 'Lịch sử':
      return <TransactionListPage app={app} />;
    case 'Chi tiết':
      return entry ? (
        <TransactionDetailScreen
          entry={entry}
          wallet={app.walletName(entry)}
          back={back}
          edit={() => setEdit({ type: 'entry', item: entry })}
          openImage={app.openImage}
          remove={() => app.removeEntry(entry)}
        />
      ) : (
        gone
      );
    case 'Ảnh đính kèm':
      return app.imageUri ? (
        <>
          <Header title="Ảnh đính kèm" back={back} />
          <PageScroll>
            <ReceiptImage
              uri={app.imageUri}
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
        <ReportsScreen
          entries={derived.entries}
          view={app.report}
          setView={app.setReport}
          today={today}
          menu={() => app.setMenu(true)}
          history={app.openHistory}
          statement={() => go('Sao kê')}
        />
      );
    case 'Sao kê':
      return (
        <StatementScreen
          data={d}
          owner={d.profileName || drive.name || undefined}
          start={app.report.date}
          today={today}
          back={back}
        />
      );
    case 'Ngân sách':
      return (
        <BudgetListScreen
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
        <BudgetDetailScreen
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
        <WalletListScreen
          d={d}
          back={back}
          edit={wallet => setEdit({ type: 'wallet', item: wallet })}
        />
      );
    case 'Chi tiết ví': {
      const wallet = d.wallets.find(w => w.id === app.walletId);
      return wallet ? <WalletDetailPage app={app} wallet={wallet} /> : gone;
    }
    case 'Chuyển tiền':
      return (
        <TransferScreen
          data={d}
          {...app.transferEnds}
          back={back}
          save={(value, message) =>
            void app.save(value, true, app.closeWith(message))
          }
        />
      );
    case 'Chi tiết chuyển tiền':
      return <TransferDetailPage app={app} gone={gone} />;
    case 'Sổ nợ':
      return (
        <DebtListScreen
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
        <GoalListScreen
          data={d}
          today={today}
          back={back}
          open={wallet => app.openWallet(wallet.id)}
          add={() => setEdit({ type: 'wallet', kind: 'goal' })}
        />
      );
    case 'Cài đặt':
      return (
        <SettingsScreen
          theme={
            d.themeMode === 'system' ? 'Theo thiết bị' : d.dark ? 'Tối' : 'Sáng'
          }
          chooseTheme={app.chooseTheme}
          notices={app.notices}
          pin={pin.toggle && { on: pin.enabled, toggle: pin.toggle }}
          back={back}
        />
      );
    case 'Hồ sơ':
      return <ProfilePage app={app} />;
    case 'Các bản sao lưu':
      return (
        <BackupListScreen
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
