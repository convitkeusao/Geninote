import { useEffect, useRef, useState } from 'react';
import {
  AppState,
  NativeModules,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import { notify } from '../../components/overlays/Overlays';
import { loadFinanceData, saveFinanceData } from '../../database/finance';
import {
  type Data,
  day,
  labels,
  monthlyOn,
  reminderTimes,
  spent,
} from '../../domain/domain';
import { dueRecurring, materializeRecurring } from '../../domain/finance';
import { debtReminders } from '../../features/debts';

const device = NativeModules.FinanceDevice;

/** Asks Android to let the app show notices. */
export const allowNotices = async () =>
  Number(Platform.Version) < 33 ||
  (await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
  )) === 'granted';

/** Tells about each budget that this change takes past 80% or 100%. */
function notifyBudgets(before: Data, after: Data, month: string) {
  for (const b of after.budgets.filter(x => x.month === month)) {
    const old = spent(before, b) / b.limit,
      now = spent(after, b) / b.limit;
    if ((old < 0.8 && now >= 0.8) || (old < 1 && now >= 1))
      device.notifyBudget(
        labels[b.category] + ' đã dùng ' + Math.floor(now * 100) + '% hạn mức.',
      );
  }
}

/** The data in memory: reads it, saves it, and plans what follows from it. */
export function useFinance(locked: boolean) {
  const [data, setData] = useState<Data>();
  const [failed, fail] = useState(false);
  const [today, setToday] = useState(day());
  const busy = useRef(false);

  const planned = useRef<string | undefined>(undefined);
  const planNotices = (value: Data) => {
    const debts = debtReminders(value);
    // Minutes after midnight.
    const times = value.reminders
      ? reminderTimes(value).map(
          x => Number(x.slice(0, 2)) * 60 + Number(x.slice(3)),
        )
      : [];
    const monthly = monthlyOn(value);
    const key = JSON.stringify([debts, times, monthly]);
    if (key === planned.current) return;
    planned.current = key;
    device.scheduleDebts?.(debts);
    device.scheduleReminders?.(times, monthly);
  };

  const load = async () => {
    try {
      fail(false);
      const result = await loadFinanceData();
      setData(result);
      planNotices(result);
    } catch {
      fail(true);
    }
  };
  useEffect(() => {
    if (!locked && !data) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked]);

  // The app can stay open past midnight.
  useEffect(() => {
    const sub = AppState.addEventListener('change', () => setToday(day()));
    return () => sub.remove();
  }, []);

  const ready = !!data?.ready;
  useEffect(() => {
    if (!data || !ready) return;
    const updated = materializeRecurring(data, today);
    const missed = dueRecurring(updated, today).length;
    if (missed)
      notify(
        missed + ' giao dịch lặp lại chưa ghi được',
        'Ví không đủ tiền. App sẽ tự ghi khi ví có đủ.',
        'info',
      );
    if (updated === data || busy.current) return;
    busy.current = true;
    saveFinanceData(updated)
      .then(() => setData(updated))
      .catch(() => notify('Chưa lưu được giao dịch lặp lại'))
      .finally(() => {
        busy.current = false;
      });
    // Runs when the app is ready and once per day, not after every change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, today]);

  // Asked as soon as the app opens. Notices are the only permission it needs,
  // and Android stops showing the question once it is allowed or refused twice.
  useEffect(() => {
    allowNotices().catch(() => {});
  }, []);

  /** Saves the changed data, then runs "done". A save under way is not joined by another. */
  async function save(changed: Data, done: () => void) {
    if (busy.current || !data) return;
    busy.current = true;
    try {
      // A new repeat, or a wallet with money again, can make repeats due at once.
      const value = materializeRecurring(changed);
      await saveFinanceData(value);
      setData(value);
      planNotices(value);
      if (value.wallets.some(w => w.due && !data.wallets.includes(w)))
        void allowNotices();
      if (value.alerts) notifyBudgets(data, value, today.slice(0, 7));
      done();
    } catch (error) {
      notify(
        'Chưa lưu được',
        error instanceof Error ? error.message : 'Kiểm tra dung lượng máy.',
      );
    } finally {
      busy.current = false;
    }
  }
  return { data, failed, today, load, save };
}
