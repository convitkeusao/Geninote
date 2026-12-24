import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { notify } from '../../components/overlays/Overlays';
import { loadFinanceData, saveFinanceData } from '../../database/finance';
import { type Data, day } from '../../domain/domain';
import { carryBudgets } from '../../domain/finance';

/** The data in memory: reads it, saves it, and starts each month's budgets. */
export function useFinance(locked: boolean) {
  const [data, setData] = useState<Data>();
  const [broken, fail] = useState(false);
  const [today, setToday] = useState(day());
  const busy = useRef(false);

  const load = async () => {
    try {
      fail(false);
      setData(await loadFinanceData());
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
    const updated = carryBudgets(data, today);
    if (updated === data || busy.current) return;
    busy.current = true;
    saveFinanceData(updated)
      .then(() => setData(updated))
      .catch(() => notify('Chưa lưu được ngân sách tháng này'))
      .finally(() => {
        busy.current = false;
      });
    // Runs when the app is ready and once per day, not after every change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, today]);

  /** Saves the changed data, then runs "done". A save under way is not joined by another. */
  async function save(
    changed: Data,
    done: () => void,
    failed = 'Chưa lưu được',
  ) {
    if (busy.current || !data) return;
    busy.current = true;
    try {
      // A backup can be from an earlier month.
      const value = carryBudgets(changed);
      await saveFinanceData(value);
      setData(value);
      done();
    } catch (error) {
      notify(
        failed,
        error instanceof Error ? error.message : 'Kiểm tra dung lượng máy.',
      );
    } finally {
      busy.current = false;
    }
  }
  return { data, failed: broken, today, load, save };
}
