import React from 'react';
import { Donut, Savings, Plus } from '../components/common/icons/icons';
import HomeScreen from '../screens/home/HomeScreen';
import { homeReminders } from '../utils/reminders';
import type { AppModel } from '../hooks/useAppModel';

export function HomePage({ app }: { app: AppModel }) {
  const { d, derived, dueDebts, go } = app;
  return (
    <HomeScreen
      name={d.profileName || app.backup.drive.name || undefined}
      menu={() => app.setMenu(true)}
      profile={() => go('Hồ sơ')}
      history={app.openHistory}
      available={derived.available}
      reminders={homeReminders(d, dueDebts, derived.alerts, app.today)}
      steps={[
        {
          icon: Plus,
          title: 'Ghi khoản chi đầu tiên',
          on: () => app.add('expense'),
        },
        {
          icon: Donut,
          title: 'Đặt ngân sách tháng này',
          on: () => app.setEdit({ type: 'budget', month: app.month }),
        },
        {
          icon: Savings,
          title: 'Tạo mục tiêu tiết kiệm',
          on: () => app.setEdit({ type: 'wallet', kind: 'goal' }),
        },
      ]}
      remind={x =>
        x.kind === 'budget' ? app.openBudget(x.id) : app.openWallet(x.id)
      }
      wallets={() => go('Tài khoản')}
      today={app.today}
      entries={derived.entries}
    />
  );
}
