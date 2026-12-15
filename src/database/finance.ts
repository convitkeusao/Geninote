import AsyncStorage from '@react-native-async-storage/async-storage';
import { Data, initial, upgradeWallets, validate } from '../domain/domain';
import { readDatabase, tidyDatabase, writeDatabase } from './database';
import {
  parseRestoredFinanceData,
  materializeRecurring,
} from '../domain/finance';

export const FINANCE_STORAGE_KEY = 'finance.v1';

export async function loadFinanceData(): Promise<Data> {
  const saved = (await readDatabase()) as Data | undefined;
  let data: Data;
  if (saved) {
    data = validate(upgradeWallets(saved));
    // The database is known to be good now; a failure here is tried again next time.
    tidyDatabase().catch(() => {});
  } else {
    // First run on SQLite: copy what AsyncStorage holds. The old copy goes at the next start,
    // after the database has been read back.
    const raw = await AsyncStorage.getItem(FINANCE_STORAGE_KEY);
    data = raw === null ? initial : parseRestoredFinanceData(raw);
    await writeDatabase(data);
  }
  const expanded = materializeRecurring(data);
  if (expanded !== data) await saveFinanceData(expanded);
  return expanded;
}

export async function saveFinanceData(value: Data): Promise<void> {
  await writeDatabase(validate(value));
}
