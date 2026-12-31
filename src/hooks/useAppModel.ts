import { useEffect, useMemo, useState } from 'react';
import { BackHandler, Keyboard } from 'react-native';
import { PenLine } from '../components/common/icons/icons';
import {
  choose,
  closeOverlay,
  confirm,
  notifyDone,
} from '../components/common/overlays/OverlayHost';
import { type Data, day, type Entry } from '../utils';
import {
  budgetDay,
  createEntryDraft,
  deriveFinanceData,
  startedWallet,
} from '../utils/financeData';
import { thisMonth, type ReportView } from '../utils/reportData';
import { hasUnsavedChanges } from './useUnsavedChanges';
import { useKeyboard } from './useKeyboard';
import { deleteActions } from './deleteActions';
import { useBackup } from './useBackup';
import { useGoogleName } from './useGoogleName';
import { useTransactionList } from './useTransactionList';
import { useNotices } from './useNotices';
import { useNavigation } from './useNavigation';
import { usePaging } from './usePaging';

export type AppModelInput = {
  data: Data;
  today: string;
  dark: boolean;
  locked: boolean;
  save: (changed: Data, done: () => void, failed?: string) => Promise<void>;
};

export function useAppModel({
  data,
  today,
  dark,
  locked,
  save: store,
}: AppModelInput) {
  const nav = useNavigation();
  const { tab, setTab, setStack, screen, edit, setEdit, go, closePage } = nav;
  const d = useMemo(
    () => (data.themeMode === 'system' ? { ...data, dark } : data),
    [data, dark],
  );
  const month = today.slice(0, 7);
  const derived = useMemo(() => {
    const result = deriveFinanceData(data, month);
    const days = [...new Set(result.history.map(e => e.date))];
    const months = [...new Set([month, ...days.map(x => x.slice(0, 7))])];
    return { ...result, months: months.sort().reverse() };
  }, [data, month]);
  const inHistory = screen === 'Lịch sử' || (!screen && tab === 1);
  const history = useTransactionList(derived.history, inHistory);
  const [budgetDate, setBudgetDate] = useState(day());
  const [report, setReport] = useState<ReportView>(() => thisMonth(day()));

  const [intro, setIntro] = useState(0);

  const keyboard = useKeyboard();

  const paging = usePaging(
    [tab, ...nav.stack].join('/'),
    nav.stack.length,
    history.visible,
  );

  const save = (
    changed: Data,
    exit = true,
    onSaved?: () => void,
    failed?: string,
  ) =>
    store(
      changed,
      () => {
        if (exit) {
          Keyboard.dismiss();
          if (edit && !onSaved)
            notifyDone(edit.type === 'entry' ? 'Đã lưu giao dịch' : 'Đã lưu');
          setEdit(undefined);
          setStack(s => s.filter(v => v !== 'Chi tiết'));
        }
        onSaved?.();
      },
      failed,
    );
  const closeWith = (message: string) => () => {
    closePage();
    notifyDone(message);
  };

  const backup = useBackup(
    data,
    restored =>
      save({ ...restored, ready: true }, true, () => {
        setStack([]);
        setTab(0);
        notifyDone('Đã khôi phục dữ liệu');
      }),
    () => setIntro(1),
  );
  const { drive, found, setFound } = backup;
  const notices = useNotices(
    data,
    today,
    locked,
    value => void save(value, false),
    id => {
      if (data.wallets.some(w => w.id === id)) nav.openWallet(id);
    },
  );
  useGoogleName(drive.name, data, value => void save(value, false));

  const askToLeave = (on: () => void) =>
    confirm({
      title: 'Bỏ thay đổi?',
      look: { icon: PenLine },
      message: 'Nội dung vừa nhập chưa được lưu.',
      action: 'Bỏ thay đổi',
      stay: 'Sửa tiếp',
      on,
    });
  const leave = () => {
    if (nav.menu) nav.setMenu(false);
    else if (nav.addMenu) nav.setAddMenu(false);
    else if (edit) setEdit(undefined);
    else if (inHistory && history.searching) history.setSearching(false);
    else if (!d.ready && intro > 0) setIntro(intro - 1);
    else if (screen) closePage();
    else if (tab) setTab(0);
    else return false;
    return true;
  };
  const back = () => {
    if (locked) return true;
    if (closeOverlay()) return true;
    if (found) {
      if (!drive.busy) setFound(undefined);
      return true;
    }
    Keyboard.dismiss();
    if (hasUnsavedChanges()) {
      askToLeave(leave);
      return true;
    }
    return leave();
  };
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', back);
    return () => sub.remove();
  });

  const add = (kind: 'expense' | 'income') => {
    Keyboard.dismiss();
    setEdit(createEntryDraft(d, kind));
  };

  return {
    ...nav,
    d,
    today,
    month,
    derived,
    history,
    paging,
    report,
    setReport,
    keyboard,
    budgetDate,
    setBudgetDate,
    intro,
    setIntro,
    save,
    closeWith,
    backup,
    notices,
    back,
    walletName: (e: Entry) => derived.walletNames.get(e.wallet) || '',
    add,
    inHistory,
    selectTab: (i: number) => {
      nav.setAddMenu(false);
      history.reset(month);
      setReport(thisMonth(today));
      paging.forget();
      setTab(i);
    },
    openHistory: (list: Entry[], title: string) => {
      history.reset(undefined, list, title);
      go('Lịch sử');
    },
    openRecord: (e: Entry) => {
      const started = startedWallet(e);
      if (started) nav.openWallet(started);
      else nav.openEntryOrMove(e);
    },
    openBudgets: () => {
      setBudgetDate(budgetDay(d, today));
      go('Ngân sách');
    },
    ...deleteActions(d, save, closePage),
    chooseTheme: () =>
      choose({
        title: 'Giao diện',
        items: [
          { value: 'light', title: 'Sáng' },
          { value: 'dark', title: 'Tối' },
          { value: 'system', title: 'Theo thiết bị' },
        ],
        value: d.themeMode === 'system' ? 'system' : d.dark ? 'dark' : 'light',
        set: value => {
          void save(
            value === 'system'
              ? { ...d, themeMode: 'system' }
              : { ...d, dark: value === 'dark', themeMode: undefined },
            false,
          );
        },
      }),
  };
}
export type AppModel = ReturnType<typeof useAppModel>;
