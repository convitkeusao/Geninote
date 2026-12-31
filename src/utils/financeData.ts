import { type Entry, type Budget, type Data, onlineWallet } from './types';
import { newestFirst, transactions, balance } from './balances';
import { historyEntries, type HistoryEntry } from './debtHistory';
import { upgradeWallets, validate } from './validators';

export * from './budgets';
export * from './transactions';
export * from './transfers';
export * from './debtHistory';

export type FinanceDerived = {
  currentBudgets: Budget[];
  available: number;
  debt: number;
  lent: number;
  saved: number;
  entries: Entry[];
  history: HistoryEntry[];
  walletNames: Map<string, string>;
};

export function deriveFinanceData(
  data: Data | undefined,
  month: string,
): FinanceDerived {
  if (!data) {
    return {
      currentBudgets: [],
      available: 0,
      debt: 0,
      lent: 0,
      saved: 0,
      entries: [],
      history: [],
      walletNames: new Map(),
    };
  }

  const currentBudgets = data.budgets.filter(budget => budget.month === month);
  const totals = { available: 0, debt: 0, lent: 0, saved: 0 };
  for (const wallet of data.wallets) {
    const left = balance(data, wallet);
    if (wallet.kind === 'debt') totals.debt -= left;
    else if (wallet.kind === 'lent') totals.lent += left;
    else if (wallet.kind === 'goal') totals.saved += left;
    else totals.available += left;
  }
  const entries = newestFirst(transactions(data));
  const history = historyEntries(data);
  const walletNames = new Map(
    data.wallets.map(wallet => [wallet.id, wallet.name]),
  );

  return { currentBudgets, ...totals, entries, history, walletNames };
}

export function parseRestoredFinanceData(raw: string): Data {
  return validate(upgradeWallets(JSON.parse(raw)));
}

export const setupWallets = (
  data: Data,
  cash: string,
  online: string,
): Data['wallets'] => [
  ...data.wallets.map(w =>
    w.id === 'cash' ? { ...w, opening: Number(cash) } : w,
  ),
  onlineWallet(Number(online)),
];
