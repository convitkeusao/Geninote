import { NativeModules } from 'react-native';
import type { Budget, Data, Entry, Goal, Wallet } from '../domain/domain';

// SQLite storage. One table per kind of record; rows reference each other with
// foreign keys. The app keeps working on a whole Data value, and a save writes only
// the rows that changed, in a single transaction.
// Every value is encrypted on its way in and decrypted on its way out (Vault.kt).

type Value = string | number | null;
/** "how" has a letter for each value: see HOW. Without it nothing is encrypted. */
export type Statement = [sql: string, args: Value[], how?: string];
const native = () => NativeModules.FinanceDatabase;

/** 1: readable values. 2: the same tables, encrypted. */
export const SCHEMA_VERSION = 2;
export const schema = [
  `CREATE TABLE settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  )`,
  `CREATE TABLE wallets (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    kind TEXT CHECK (kind IN ('debt', 'lent', 'goal')),
    opening INTEGER NOT NULL,
    target INTEGER,
    due TEXT,
    color TEXT NOT NULL,
    note TEXT NOT NULL,
    position INTEGER NOT NULL
  )`,
  // Goals from the first version of the app, kept for old records only.
  `CREATE TABLE old_goals (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    target INTEGER NOT NULL,
    date TEXT NOT NULL,
    position INTEGER NOT NULL
  )`,
  `CREATE TABLE entries (
    id TEXT PRIMARY KEY NOT NULL,
    wallet_id TEXT NOT NULL
      REFERENCES wallets (id) DEFERRABLE INITIALLY DEFERRED,
    kind TEXT NOT NULL
      CHECK (kind IN ('expense', 'income', 'deposit', 'withdraw')),
    amount INTEGER NOT NULL CHECK (amount > 0),
    date TEXT NOT NULL,
    category TEXT NOT NULL,
    note TEXT NOT NULL,
    goal_id TEXT REFERENCES old_goals (id) DEFERRABLE INITIALLY DEFERRED,
    attachment TEXT,
    repeat TEXT,
    repeat_until TEXT,
    repeat_source TEXT,
    position INTEGER NOT NULL
  )`,
  `CREATE TABLE budgets (
    id TEXT PRIMARY KEY NOT NULL,
    category TEXT NOT NULL,
    month TEXT NOT NULL,
    amount_limit INTEGER NOT NULL CHECK (amount_limit > 0),
    position INTEGER NOT NULL
  )`,
  'CREATE INDEX entries_by_wallet ON entries (wallet_id)',
];

const columns = {
  settings: ['key', 'value'],
  wallets: [
    'id',
    'name',
    'type',
    'kind',
    'opening',
    'target',
    'due',
    'color',
    'note',
    'position',
  ],
  old_goals: ['id', 'name', 'target', 'date', 'position'],
  entries: [
    'id',
    'wallet_id',
    'kind',
    'amount',
    'date',
    'category',
    'note',
    'goal_id',
    'attachment',
    'repeat',
    'repeat_until',
    'repeat_source',
    'position',
  ],
  budgets: ['id', 'category', 'month', 'amount_limit', 'position'],
};
type Table = keyof typeof columns;
/** Columns that go by another name in the app. */
const fields: Record<string, string> = {
  wallet_id: 'wallet',
  goal_id: 'goal',
  repeat_until: 'repeatUntil',
  repeat_source: 'repeatSource',
  amount_limit: 'limit',
};
const field = (column: string) => fields[column] ?? column;
// How a column is stored. p: as it is, to sort by. f: encrypted, always with the same
// result, because rows are found and linked by it. e: encrypted together with the other
// "e" values of the row, different every time.
const HOW: Record<string, string> = {
  position: 'p',
  key: 'f',
  id: 'f',
  wallet_id: 'f',
  goal_id: 'f',
};
const how = (names: string[]) => names.map(name => HOW[name] ?? 'e').join('');
// Parents first when writing, children first when deleting.
const tables = Object.keys(columns) as Table[];
const settingKeys = [
  'version',
  'dark',
  'ready',
  'alerts',
  'reminders',
  'themeMode',
  'profileName',
  'silent',
  'repeatBudgets',
  'skippedRepeats',
  'reminderTimes',
  'monthly',
  'dueNotices',
] as const;

/** What is in the database now: each table's rows by key, as their SQL values. */
type Snapshot = Record<Table, Map<string, Value[]>>;
let stored: Snapshot | undefined;

/**
 * Keeps list order in a "position" column. New records usually arrive at the start or
 * the end, so existing rows keep their number and do not have to be rewritten.
 */
function positions(ids: string[], before?: Map<string, Value[]>): number[] {
  const known = ids.map(id => {
    const row = before?.get(id);
    return row ? Number(row[row.length - 1]) : undefined;
  });
  const first = known.findIndex(n => n !== undefined);
  if (first < 0) return ids.map((_, i) => i);
  let last = first;
  while (last + 1 < known.length && known[last + 1] !== undefined) last++;
  const ordered = known
    .slice(first, last + 1)
    .every((n, i, list) => i === 0 || n! > list[i - 1]!);
  const simple = known.slice(last + 1).every(n => n === undefined);
  if (!ordered || !simple) return ids.map((_, i) => i);
  return known.map((n, i) =>
    i < first
      ? known[first]! - (first - i)
      : i > last
      ? known[last]! + (i - last)
      : n!,
  );
}

// Records are replaced, never changed in place, so a row stays right for its record.
const madeRows = new WeakMap<object, Value[]>();

function toRows(data: Data, before?: Snapshot): Snapshot {
  const table = (name: Table, list: { id: string }[]) => {
    const place = positions(
      list.map(item => item.id),
      before?.[name],
    );
    const names = columns[name].slice(0, -1).map(field);
    return new Map(
      list.map((item, i) => {
        const known = madeRows.get(item);
        if (known && known[known.length - 1] === place[i])
          return [item.id, known];
        const values = item as Record<string, Value | undefined>;
        const made = [...names.map(key => values[key] ?? null), place[i]];
        madeRows.set(item, made);
        return [item.id, made];
      }),
    );
  };
  return {
    settings: new Map(
      settingKeys
        .filter(key => data[key] !== undefined)
        .map(key => [key, [key, JSON.stringify(data[key])]]),
    ),
    wallets: table('wallets', data.wallets),
    old_goals: table('old_goals', data.goals),
    entries: table('entries', data.entries),
    budgets: table('budgets', data.budgets),
  };
}

/** The statements that turn "before" into "after". Without "before", starts clean. */
export function changes(after: Snapshot, before?: Snapshot): Statement[] {
  const list: Statement[] = [];
  for (const table of [...tables].reverse()) {
    const key = columns[table][0];
    if (!before) list.push([`DELETE FROM ${table}`, []]);
    else
      for (const id of before[table].keys())
        if (!after[table].has(id))
          list.push([
            `DELETE FROM ${table} WHERE ${key} = ?`,
            [id],
            how([key]),
          ]);
  }
  for (const table of tables) {
    const names = columns[table];
    const sql =
      `INSERT OR REPLACE INTO ${table} (${names.join(', ')}) ` +
      `VALUES (${names.map(() => '?').join(', ')})`;
    const letters = how(names);
    for (const [id, row] of after[table]) {
      const old = before?.[table].get(id);
      if (old === row) continue;
      if (!old || row.some((value, i) => value !== old[i]))
        list.push([sql, row, letters]);
    }
  }
  return list;
}

/** The records of a table, leaving out the values that are empty. */
function records<T extends object>(rows: Snapshot, table: Table): T[] {
  const names = columns[table].slice(0, -1).map(field);
  return Array.from(rows[table].values(), row => {
    const item: Record<string, Value> = {};
    names.forEach((name, i) => {
      if (row[i] !== null) item[name] = row[i];
    });
    madeRows.set(item, row);
    return item as T;
  });
}

/** Everything saved so far, or undefined when the database has never been filled. */
export async function readDatabase(): Promise<unknown | undefined> {
  const [[found]] = await native().query('PRAGMA user_version');
  const version = Number(found);
  if (version > SCHEMA_VERSION)
    throw new Error('Dữ liệu thuộc phiên bản ứng dụng mới hơn.');
  const mark: Statement = [`PRAGMA user_version = ${SCHEMA_VERSION}`, []];
  if (!version)
    await native().run([...schema.map((sql): Statement => [sql, []]), mark]);
  const rows = {} as Snapshot;
  for (const table of tables) {
    const names = columns[table];
    const list: Value[][] = await native().query(
      `SELECT ${names.join(', ')} FROM ${table} ORDER BY ${
        names[names.length - 1]
      }`,
    );
    rows[table] = new Map(list.map(row => [String(row[0]), row]));
  }
  // Writes every row again, now encrypted. One transaction, so stopping halfway is safe.
  if (version === 1)
    await native().run([
      ...changes(rows),
      ['DROP INDEX IF EXISTS entries_by_date', []],
      mark,
    ]);
  if (!rows.settings.size) return undefined;
  stored = rows;
  return {
    ...Object.fromEntries(
      Array.from(rows.settings.values(), ([key, value]) => [
        key,
        JSON.parse(String(value)),
      ]),
    ),
    wallets: records<Wallet>(rows, 'wallets'),
    goals: records<Goal>(rows, 'old_goals'),
    entries: records<Entry>(rows, 'entries'),
    budgets: records<Budget>(rows, 'budgets'),
  };
}

/** Removes what older versions left readable on the phone. */
export const tidyDatabase = async (): Promise<void> => native().tidy?.();

export async function writeDatabase(data: Data): Promise<void> {
  const next = toRows(data, stored);
  const statements = changes(next, stored);
  if (statements.length) await native().run(statements);
  // Only after the transaction succeeded, so a failed save is tried again in full.
  stored = next;
}
