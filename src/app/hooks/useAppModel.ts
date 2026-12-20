import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Keyboard, Linking, NativeModules } from 'react-native';
import {
  choose,
  closeOverlay,
  confirm,
  notify,
} from '../../components/overlays/Overlays';
import {
  type Budget,
  type Data,
  day,
  type Entry,
  labels,
  monthlyOn,
} from '../../domain/domain';
import {
  budgetDay,
  createEntryDraft,
  deriveFinanceData,
  withoutBudget,
  withoutEntries,
} from '../../domain/finance';
import { debtPeople, dueDebts } from '../../features/debts';
import type { NoticeSettings } from '../../features/notices';
import { hasUnsaved } from '../../hooks/unsaved';
import { useBackup } from './useBackup';
import { useCover } from './useCover';
import { allowNotices } from './useFinance';
import { useHistoryList } from './useHistoryList';
import { useNavigation } from './useNavigation';

const device = NativeModules.FinanceDevice;
/** Rows drawn at first, and added each time the end of a list comes near. */
const PAGE = 15;

export type AppModelInput = {
  data: Data;
  today: string;
  dark: boolean;
  /** The PIN screen covers the app. */
  locked: boolean;
  save: (changed: Data, done: () => void) => Promise<void>;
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
    return { ...result, days: days.length, months: months.sort().reverse() };
  }, [data, month]);
  const history = useHistoryList(
    derived.entries,
    derived.walletNames,
    screen === 'Lịch sử' || (!screen && tab === 1),
  );
  const [budgetDate, setBudgetDate] = useState(day());

  // The welcome screens, and after "Thiết lập ví" the setup steps 00f, 00g, 00h of the Figma file.
  const [intro, setIntro] = useState(0);
  const [setup, setSetup] = useState<'first' | 'budget' | 'debt'>();
  // Skipping a step only moves on to the next, so the user goes through
  // every recording screen before Home.
  const nextStep = () => {
    Keyboard.dismiss();
    setSetup(step =>
      step === 'first' ? 'budget' : step === 'budget' ? 'debt' : undefined,
    );
  };

  const [keyboard, setKeyboard] = useState(false);
  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () =>
        setKeyboard(true),
      ),
      hidden = Keyboard.addListener('keyboardDidHide', () =>
        setKeyboard(false),
      );
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  // Long lists are drawn a page at a time; scrolling near the end adds the next page.
  const [shown, setShown] = useState(PAGE);
  const hasMore = useRef(false);
  hasMore.current = false;
  useEffect(() => {
    setShown(PAGE);
  }, [history.visible, screen, tab, nav.walletId, nav.budgetId]);

  const save = (changed: Data, exit = true, onSaved?: () => void) =>
    store(changed, () => {
      if (exit) {
        Keyboard.dismiss();
        if (edit?.type === 'entry' && !onSaved)
          notify('Đã lưu giao dịch', undefined, 'success');
        setEdit(undefined);
        setStack(s => s.filter(v => v !== 'Chi tiết'));
      }
      onSaved?.();
    });
  /** For pages that close once they have saved. */
  const closeWith = (message: string) => () => {
    closePage();
    notify(message, undefined, 'success');
  };

  const backup = useBackup(
    data,
    // Notices stay as set on this phone.
    restored =>
      save(
        {
          ...restored,
          ready: true,
          alerts: d.alerts,
          reminders: d.reminders,
          reminderTimes: d.reminderTimes,
          monthly: monthlyOn(d),
          dueNotices: d.dueNotices,
        },
        true,
        () => {
          setStack([]);
          setTab(0);
          notify('Đã khôi phục dữ liệu', undefined, 'success');
        },
      ),
    () => setIntro(4),
  );
  const { drive, found, setFound } = backup;
  const cover = useCover(drive.account, drive.name);
  useEffect(() => {
    // Undefined, not empty: a name the user cleared stays cleared.
    if (drive.name && data.ready && data.profileName === undefined)
      void save({ ...data, profileName: drive.name.slice(0, 80) }, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drive.name, data]);

  // A page that has a step of its own to close before the page itself.
  const innerBack = useRef<() => void>(undefined);
  const setInnerBack = useCallback((close?: () => void) => {
    innerBack.current = close;
  }, []);
  const askToLeave = (on: () => void) =>
    confirm({
      title: 'Bỏ thay đổi?',
      message: 'Nội dung vừa nhập chưa được lưu.',
      action: 'Bỏ thay đổi',
      on,
    });
  const leave = () => {
    if (nav.addMenu) nav.setAddMenu(false);
    else if (edit) setEdit(undefined);
    else if (setup) nextStep();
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
    if (nav.goalMove) {
      nav.setGoalMove(undefined);
      return true;
    }
    if (innerBack.current) {
      innerBack.current();
      return true;
    }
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

  // The home-screen widget's + opens the app with this address.
  const opened = useRef(false);
  useEffect(() => {
    if (!data.ready) return;
    const open = ({ url }: { url: string | null }) => {
      if (url === 'chitieu://ghi-chi')
        setEdit(now => now ?? createEntryDraft(data, false, '') ?? undefined);
    };
    if (!opened.current)
      Linking.getInitialURL()
        .then(url => open({ url }))
        .catch(() => {});
    opened.current = true;
    const sub = Linking.addEventListener('url', open);
    return () => sub.remove();
  }, [data, setEdit]);

  const add = (isIncome = false, text = '', date = today) => {
    const draft = createEntryDraft(d, isIncome, text);
    if (text && !draft) {
      notify(
        'Chưa nhận ra số tiền',
        'Thử nhập “ăn sáng 35k” hoặc “nhận lương 8 triệu”.',
      );
      return;
    }
    Keyboard.dismiss();
    setEdit({ ...draft!, item: { ...draft!.item, date } });
  };
  const listen = async (done: (text: string) => void, instead: string) => {
    try {
      const text = await device.open(1);
      if (text) done(text);
    } catch {
      notify('Máy chưa có dịch vụ nhận giọng nói', instead);
    }
  };
  const people = debtPeople(d);

  return {
    ...nav,
    d,
    today,
    month,
    derived,
    history,
    paging: { shown, hasMore, more: () => setShown(n => n + PAGE) },
    keyboard,
    budgetDate,
    setBudgetDate,
    intro,
    setIntro,
    setup,
    setSetup,
    nextStep,
    save,
    closeWith,
    backup,
    ...cover,
    back,
    setInnerBack,
    /** Does it at once, or asks first when a form holds something unsaved. */
    leaveFor: (on: () => void) => (hasUnsaved() ? askToLeave(on) : on()),
    people,
    dueDebts: dueDebts(d, people, today),
    walletName: (e: Entry) => derived.walletNames.get(e.wallet) || '',
    add,
    listen,
    selectTab: (i: number) => {
      nav.setAddMenu(false);
      history.reset(month);
      setBudgetDate(budgetDay(d, today));
      setTab(i);
    },
    openHistory: (list?: Entry[]) => {
      history.reset(undefined, list);
      go('Lịch sử');
    },
    openBudgets: () => {
      setBudgetDate(budgetDay(d, today));
      go('Ngân sách');
    },
    removeEntries: (ids: string[], message: string) =>
      void save(withoutEntries(d, ids), false, closeWith(message)),
    removeWallet: (id: string, message: string) =>
      void save(
        { ...d, wallets: d.wallets.filter(w => w.id !== id) },
        true,
        closeWith(message),
      ),
    removeBudget: (budget: Budget) =>
      confirm({
        title: 'Xóa ngân sách ' + labels[budget.category] + '?',
        message: 'Các khoản chi đã ghi vẫn được giữ nguyên.',
        action: 'Xóa',
        danger: true,
        on: () =>
          void save(withoutBudget(d, budget), true, () => {
            setStack(stack => stack.filter(x => x !== 'Chi tiết ngân sách'));
            notify('Đã xóa ngân sách', undefined, 'success');
          }),
      }),
    setNotices: async (change: NoticeSettings) => {
      if (Object.values(change).includes(true) && !(await allowNotices())) {
        notify('Hãy cho phép thông báo trong cài đặt Android.');
        return;
      }
      // Written down, so that it no longer follows the daily reminder.
      void save({ ...d, monthly: monthlyOn(d), ...change }, false);
    },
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
