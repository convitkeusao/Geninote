import AsyncStorage from '@react-native-async-storage/async-storage';
import { Data, initial, upgradeWallets, validate } from '../utils';
import { readDatabase, tidyDatabase, writeDatabase } from './database';
import { carryBudgets, parseRestoredFinanceData } from '../utils/financeData';

export const FINANCE_STORAGE_KEY = 'finance.v1';

export async function loadFinanceData(): Promise<Data> {
  const saved = (await readDatabase()) as Data | undefined;
  let data: Data;
  if (saved) {
    data = validate(upgradeWallets(saved));
    tidyDatabase().catch(() => {});
  } else {
    const raw = await AsyncStorage.getItem(FINANCE_STORAGE_KEY);
    data = raw === null ? initial : parseRestoredFinanceData(raw);
    await writeDatabase(data);
  }
  const expanded = carryBudgets(data);
  if (expanded !== data) await saveFinanceData(expanded);
  return expanded;
}

export async function saveFinanceData(value: Data): Promise<void> {
  await writeDatabase(validate(value));
}
