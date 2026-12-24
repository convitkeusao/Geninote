// What the pages show, put together once.
import { type Entry, type Budget, type Data, onlineWallet } from './types';
import { newestFirst, transactions, balance, spent } from './ledger';
import { upgradeWallets, validate } from './validate';

export * from './budgets';
export * from './entries';
export * from './transfers';

export type FinanceDerived = {
  currentBudgets: Budget[];
  /** Money in ordinary wallets. Debts, loans and savings are kept apart. */
  available: number;
  /** Total still owed, as a positive amount. */
  debt: number;
  /** Still owed to me. */
  lent: number;
  /** Put aside in goals. */
  saved: number;
  entries: Entry[];
  walletNames: Map<string, string>;
  alerts: Budget[];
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
      walletNames: new Map(),
      alerts: [],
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
  const walletNames = new Map(
    data.wallets.map(wallet => [wallet.id, wallet.name]),
  );
  const alerts = currentBudgets.filter(
    budget => spent(data, budget) >= budget.limit * 0.8,
  );

  return { currentBudgets, ...totals, entries, walletNames, alerts };
}

export function parseRestoredFinanceData(raw: string): Data {
  return validate(upgradeWallets(JSON.parse(raw)));
}

/** The first accounts: cash and electronic money. */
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
