import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { confirm } from '../../components/overlays/Overlays';
import { Empty } from '../../components/ui/Empty';
import { PageHeader } from '../../components/ui/PageHeader';
import { day, money, pretty } from '../../domain/domain';
import { BudgetDetail, Budgets } from '../../features/budgets';
import { Backups, DataPage } from '../../features/data';
import { DebtBook } from '../../features/debts';
import {
  EntryDetail,
  ReceiptImage,
  TransferDetail,
} from '../../features/entries';
import { Goals } from '../../features/goals';
import { Help } from '../../features/help';
import { Home } from '../../features/home';
import { Notices } from '../../features/notices';
import { Profile, Settings } from '../../features/profile';
import { Reports } from '../../features/reports';
import {
  TransferHistory,
  Wallets,
  type TransferFilter,
} from '../../features/wallets';
import { backupTime } from '../../services/drive';
import type { AppModel } from '../hooks/useAppModel';
import type { Screen } from '../types';
import { HistoryPage } from './HistoryPage';
import { WalletPage } from './WalletPage';

export type PinSwitch = { enabled: boolean; toggle?: () => void };
const tabScreens: (Screen | undefined)[] = [undefined, 'Lịch sử', 'Ngân sách'];

/** The page on top, or the tab itself when no page is open. */
export function Page({ app, pin }: { app: AppModel; pin: PinSwitch }) {
  const { d, today, month, derived, screen, back, go, setEdit, backup } = app;
  const { drive } = backup;
  const [transferFilter, setTransferFilter] = useState<TransferFilter>({
    month: '',
    wallet: '',
  });
  // For a page whose subject was just deleted.
  const gone = (
    <>
      <PageHeader title={screen ?? ''} back={back} />
      <Empty />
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
          remove={() =>
            confirm({
              title: 'Xóa giao dịch này?',
              message: 'Không thể hoàn tác.',
              action: 'Xóa',
              danger: true,
              on: () => app.removeEntries([entry.id], 'Đã xóa giao dịch'),
            })
          }
        />
      ) : (
        gone
      );
    case 'Ảnh đính kèm':
      return entry?.attachment ? (
        <>
          <PageHeader title="Ảnh đính kèm" back={back} />
          <ReceiptImage
            uri={entry.attachment}
            style={s.receipt}
            resizeMode="contain"
          />
        </>
      ) : (
        gone
      );
    case 'Báo cáo':
      return (
        <Reports
          entries={derived.entries}
          today={today}
          back={back}
          history={app.openHistory}
          add={() => app.add()}
        />
      );
    case 'Ngân sách':
      return (
        <Budgets
          d={d}
          date={app.budgetDate}
          setDate={app.setBudgetDate}
          today={today}
          back={screen ? back : undefined}
          add={() => setEdit({ type: 'budget', month })}
          edit={item => setEdit({ type: 'budget', item, month: item.month })}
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
    case 'Ví của tôi':
      return (
        <Wallets
          d={d}
          back={back}
          history={() => {
            setTransferFilter({ month, wallet: '' });
            go('Lịch sử chuyển tiền');
          }}
          transfer={() => app.openTransfer()}
          open={wallet => app.openWallet(wallet.id)}
          add={() => setEdit({ type: 'wallet' })}
        />
      );
    case 'Chi tiết ví': {
      const wallet = d.wallets.find(w => w.id === app.walletId);
      return wallet ? <WalletPage app={app} wallet={wallet} /> : gone;
    }
    case 'Lịch sử chuyển tiền':
      return (
        <TransferHistory
          d={d}
          today={today}
          back={back}
          filter={transferFilter}
          setFilter={setTransferFilter}
          open={app.openMove}
        />
      );
    case 'Chi tiết chuyển tiền': {
      const from = d.entries.find(e => e.id === app.transferId + '-out');
      const to = d.entries.find(e => e.id === app.transferId + '-in');
      return from && to ? (
        <TransferDetail
          from={app.walletName(from)}
          to={app.walletName(to)}
          amount={from.amount}
          date={from.date}
          note={from.note.replace(/^Chuyển tiền · /, '').trim()}
          back={back}
          remove={() =>
            confirm({
              title: 'Xóa lần chuyển tiền này?',
              message: 'Số dư hai ví sẽ trở về như trước khi chuyển.',
              action: 'Xóa',
              danger: true,
              on: () =>
                app.removeEntries([from.id, to.id], 'Đã xóa chuyển tiền'),
            })
          }
        />
      ) : (
        gone
      );
    }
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
          paste={() => go('Nhập sổ nợ')}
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
    case 'Thông báo':
      return (
        <Notices
          data={d}
          budgets={derived.currentBudgets.length}
          alerts={derived.alerts}
          debts={app.dueDebts}
          today={today}
          openDebt={app.openWallet}
          back={back}
          open={app.openBudgets}
          set={change => void app.setNotices(change)}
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
          backup={
            drive.available && drive.account && drive.last
              ? 'Đã sao lưu ' + pretty(day(new Date(drive.last)).slice(5))
              : undefined
          }
          go={go}
          back={back}
        />
      );
    case 'Dữ liệu':
      return (
        <DataPage
          back={back}
          google={
            drive.available
              ? {
                  account: drive.account,
                  detail: driveDetail(drive),
                  busy: drive.busy,
                  connect: () => void backup.connect(),
                  backup: () => void backup.backupNow(),
                  backups: () => go('Các bản sao lưu'),
                  disconnect: backup.disconnect,
                }
              : undefined
          }
        />
      );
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
    case 'Trợ giúp & giới thiệu':
      return <Help back={back} />;
    default:
      return app.tab === 0 ? <HomeTab app={app} /> : <ProfileTab app={app} />;
  }
}

function driveDetail(drive: AppModel['backup']['drive']) {
  if (drive.busy) return 'Đang xử lý…';
  if (!drive.account) return 'Đổi máy không mất dữ liệu';
  if (drive.expired) return 'Cần đăng nhập lại';
  if (drive.last) return 'Lần gần nhất: ' + backupTime(drive.last);
  return 'Chưa sao lưu lần nào';
}

function HomeTab({ app }: { app: AppModel }) {
  const { d, derived, dueDebts, go } = app;
  return (
    <Home
      name={d.profileName}
      cover={app.cover}
      top={useSafeAreaInsets().top}
      notify={() => go('Thông báo')}
      hasAlerts={derived.alerts.length + dueDebts.length > 0}
      profile={() => app.setTab(3)}
      history={app.openHistory}
      available={derived.available}
      people={app.people}
      debts={() => go('Sổ nợ')}
      openDebt={app.openWallet}
      wallets={() => go('Ví của tôi')}
      today={app.today}
      entries={derived.entries}
    />
  );
}

function ProfileTab({ app }: { app: AppModel }) {
  const { d, derived } = app;
  const { available, debt, lent } = derived;
  // Wallets that hold money now: not debts, loans or savings goals.
  const wallets = d.wallets.filter(w => !w.kind).length;
  const goals = d.wallets.filter(w => w.kind === 'goal').length;
  return (
    <Profile
      name={d.profileName}
      cover={app.cover}
      days={derived.days}
      wallets={wallets + ' ví · ' + money(available)}
      debts={[
        lent > 0 && 'Cho vay ' + money(lent),
        debt > 0 && 'Đi vay ' + money(debt),
      ]
        .filter(Boolean)
        .join(' · ')}
      goals={goals ? goals + ' mục tiêu' : undefined}
      go={app.go}
    />
  );
}

const s = StyleSheet.create({
  receipt: { flex: 1, width: '100%', minHeight: 400 },
});
