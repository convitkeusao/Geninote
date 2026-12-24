import { useEffect, useMemo, useState } from 'react';
import { BackHandler, Keyboard } from 'react-native';
import { PenLine } from '../../components/icons/icons';
import {
  choose,
  closeOverlay,
  confirm,
  notifyDone,
} from '../../components/overlays/Overlays';
import { type Data, day, type Entry } from '../../domain/domain';
import {
  budgetDay,
  createEntryDraft,
  deriveFinanceData,
} from '../../domain/finance';
import { debtPeople, dueDebts } from '../../features/debts';
import { thisMonth, type ReportView } from '../../features/reports';
import { hasUnsaved } from '../../hooks/unsaved';
import { useKeyboard } from '../../hooks/useKeyboard';
import { removals } from './removals';
import { useBackup } from './useBackup';
import { useGoogleName } from './useGoogleName';
import { useHistoryList } from './useHistoryList';
import { useNavigation } from './useNavigation';
import { usePaging } from './usePaging';
import { useWidgetLink } from './useWidgetLink';

export type AppModelInput = {
  data: Data;
  today: string;
  dark: boolean;
  /** The PIN screen covers the app. */
  locked: boolean;
  save: (changed: Data, done: () => void, failed?: string) => Promise<void>;
};

/** Everything the pages share: the data, where the user is and what they can do. */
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
    // Already newest first.
    const days = [...new Set(result.entries.map(e => e.date))];
    const months = [...new Set([month, ...days.map(x => x.slice(0, 7))])];
    return { ...result, months: months.sort().reverse() };
  }, [data, month]);
  const inHistory = screen === 'Lịch sử' || (!screen && tab === 1);
  const history = useHistoryList(derived.entries, inHistory);
  const [budgetDate, setBudgetDate] = useState(day());
  const [report, setReport] = useState<ReportView>(() => thisMonth(day()));

  // Signing in (0) and the first wallets (1), until there is data.
  const [intro, setIntro] = useState(0);

  const keyboard = useKeyboard();

  // Long lists are drawn a page at a time; scrolling near the end adds the next page.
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
  /** For pages that close once they have saved. */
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
  /** False when there is nothing left to go back from. */
  const back = () => {
    if (locked) return true;
    if (closeOverlay()) return true;
    if (found) {
      if (!drive.busy) setFound(undefined);
      return true;
    }
    Keyboard.dismiss();
    if (hasUnsaved()) {
      askToLeave(leave);
      return true;
    }
    return leave();
  };
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', back);
    return () => sub.remove();
  });

  useWidgetLink(data.ready, () =>
    setEdit(now => now ?? createEntryDraft(data, 'expense')),
  );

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
    back,
    dueDebts: dueDebts(debtPeople(d), today),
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
    openBudgets: () => {
      setBudgetDate(budgetDay(d, today));
      go('Ngân sách');
    },
    ...removals(d, save, closePage),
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
/** Handed to every page as "app". */
export type AppModel = ReturnType<typeof useAppModel>;
