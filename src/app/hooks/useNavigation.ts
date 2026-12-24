import { useState } from 'react';
import { Keyboard } from 'react-native';
import type { Entry } from '../../domain/domain';
import type { Edit, Screen, TransferEnds } from '../types';

/** Where the user is: the tab, the pages on top of it, the open form and what they show. */
export function useNavigation() {
  const [tab, setTab] = useState(0);
  const [stack, setStack] = useState<Screen[]>([]);
  const [edit, setEdit] = useState<Edit>();
  const [addMenu, setAddMenu] = useState(false);
  /** The side menu of the tabs. */
  const [menu, setMenu] = useState(false);
  const [debtSide, setDebtSide] = useState<'lent' | 'debt'>('lent');
  const [entryId, setEntryId] = useState('');
  const [budgetId, setBudgetId] = useState('');
  const [walletId, setWalletId] = useState('');
  const [transferId, setTransferId] = useState('');
  const [transferEnds, setTransferEnds] = useState<TransferEnds>({});

  const go = (screen: Screen) => {
    Keyboard.dismiss();
    setStack(pages => [...pages, screen]);
  };
  const openEntry = (e: Entry) => {
    setEntryId(e.id);
    go('Chi tiết');
  };
  const openMove = (id: string) => {
    setTransferId(id);
    go('Chi tiết chuyển tiền');
  };
  return {
    tab,
    setTab,
    stack,
    setStack,
    screen: stack.at(-1),
    edit,
    setEdit,
    addMenu,
    setAddMenu,
    menu,
    setMenu,
    debtSide,
    setDebtSide,
    entryId,
    budgetId,
    walletId,
    transferId,
    transferEnds,
    go,
    closePage: () => setStack(pages => pages.slice(0, -1)),
    openEntry,
    openMove,
    /** For lists that also hold the two halves of a transfer. */
    openEntryOrMove: (e: Entry) =>
      /-(in|out)$/.test(e.id)
        ? openMove(e.id.replace(/-(in|out)$/, ''))
        : openEntry(e),
    openWallet: (id: string) => {
      setWalletId(id);
      go('Chi tiết ví');
    },
    openBudget: (id: string) => {
      setBudgetId(id);
      go('Chi tiết ngân sách');
    },
    openTransfer: (ends: TransferEnds) => {
      setTransferEnds(ends);
      go('Chuyển tiền');
    },
  };
}
