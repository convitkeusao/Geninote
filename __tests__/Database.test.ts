import type { Data } from '../src/utils';
import { initial, onlineWallet, validate } from '../src/utils';

const { DatabaseSync } = require('node:sqlite');
const { Buffer } = require('node:buffer');
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

let salt = 0;
const seal = (value: any, how?: string) =>
  value === null || !how || how === 'p'
    ? value
    : Buffer.from(
        (how === 'f' ? '' : ++salt) +
          '~' +
          Buffer.from(JSON.stringify(value)).toString('base64'),
      );
const unseal = (value: any) =>
  value instanceof Uint8Array
    ? JSON.parse(
        Buffer.from(
          Buffer.from(value).toString().split('~')[1],
          'base64',
        ).toString(),
      )
    : value;

let db: any;
let fake: any;
let statements: string[];
function restart() {
  jest.resetModules();
  const { NativeModules: modules } = require('react-native');
  modules.FinanceDatabase = fake;
  return {
    finance:
      require('../src/storage/financeStorage') as typeof import('../src/storage/financeStorage'),
    storage: require('@react-native-async-storage/async-storage'),
  };
}
beforeEach(() => {
  db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON; PRAGMA ignore_check_constraints = ON');
  statements = [];
  fake = {
    query: async (sql: string) =>
      db
        .prepare(sql)
        .all()
        .map((row: object) => Object.values(row).map(unseal)),
    run: async (list: [string, any[], string?][]) => {
      db.exec('BEGIN');
      try {
        for (const [sql, args, how] of list) {
          statements.push(sql);
          db.prepare(sql).run(...args.map((x, i) => seal(x, how?.[i])));
        }
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
});

const cash = { ...initial.wallets[0], opening: 900000 };
const entry = (id: string) => ({
  id,
  wallet: 'cash',
  kind: 'expense' as const,
  amount: 10000,
  date: '2026-12-01',
  category: 'food',
  note: id,
});
const sample: Data = validate({
  ...initial,
  ready: true,
  wallets: [
    cash,
    {
      ...cash,
      id: 'nam',
      name: 'Nam',
      kind: 'debt',
      opening: -57000,
      due: '2026-12-31',
      months: 6,
      interest: 7000,
    },
    { ...cash, id: 'pc', name: 'Laptop', kind: 'goal', target: 20000000 },
    onlineWallet(70000),
  ],
  entries: [entry('b'), entry('a')],
  budgets: [{ id: 'x', category: 'food', limit: 100000, month: '2026-12' }],
  skippedRepeats: ['b-repeat-2027-01-01'],
});

test('lưu rồi mở lại vẫn nguyên vẹn, kể cả thứ tự', async () => {
  const first = restart().finance;
  await first.loadFinanceData();
  await first.saveFinanceData(sample);
  expect(await restart().finance.loadFinanceData()).toEqual(sample);
});

test('lần đầu chép dữ liệu AsyncStorage sang và giữ lại bản cũ', async () => {
  const { finance, storage } = restart();
  const old = {
    ...sample,
    wallets: [
      cash,
      { ...cash, id: 'nam', name: 'Nam', debt: true, opening: -50000 },
    ],
  };
  const raw = JSON.stringify(old);
  await storage.setItem(finance.FINANCE_STORAGE_KEY, raw);
  const data = await finance.loadFinanceData();
  expect(data.entries).toEqual(sample.entries);
  expect(data.wallets[1]).toMatchObject({ kind: 'debt', opening: -50000 });
  expect(data.wallets[2]).toEqual(onlineWallet());
  expect(await storage.getItem(finance.FINANCE_STORAGE_KEY)).toBe(raw);
});

test('thêm một giao dịch chỉ ghi một dòng', async () => {
  const { finance } = restart();
  await finance.loadFinanceData();
  await finance.saveFinanceData(sample);
  statements = [];
  const next = { ...sample, entries: [entry('c'), ...sample.entries] };
  await finance.saveFinanceData(next);
  expect(statements).toHaveLength(1);
  expect(await restart().finance.loadFinanceData()).toEqual(next);
});

test('xóa và sửa được ghi đúng', async () => {
  const { finance } = restart();
  await finance.loadFinanceData();
  await finance.saveFinanceData(sample);
  const next = {
    ...sample,
    wallets: [sample.wallets[0], sample.wallets[2], sample.wallets[3]],
    entries: [{ ...entry('a'), amount: 25000 }],
    budgets: [],
  };
  await finance.saveFinanceData(next);
  expect(await restart().finance.loadFinanceData()).toEqual(next);
});

test('lưu lỗi thì không mất dữ liệu cũ và lần sau lưu lại được', async () => {
  const { finance } = restart();
  await finance.loadFinanceData();
  await finance.saveFinanceData(sample);
  const run = fake.run;
  fake.run = async () => {
    throw new Error('đầy bộ nhớ');
  };
  const next = { ...sample, entries: [entry('c'), ...sample.entries] };
  await expect(finance.saveFinanceData(next)).rejects.toThrow('đầy bộ nhớ');
  fake.run = run;
  expect(await restart().finance.loadFinanceData()).toEqual(sample);
  await finance.saveFinanceData(next);
  expect(await restart().finance.loadFinanceData()).toEqual(next);
});

const inside = () =>
  ['settings', 'wallets', 'entries', 'budgets'].flatMap(table =>
    db
      .prepare('SELECT * FROM ' + table)
      .all()
      .flatMap((row: object) => Object.entries(row)),
  ) as [string, unknown][];
const readable = () =>
  inside().filter(
    ([name, value]) =>
      name !== 'position' && value !== null && !(value instanceof Uint8Array),
  );

test('mọi giá trị đều được mã hóa trước khi ghi', async () => {
  const { finance } = restart();
  await finance.loadFinanceData();
  await finance.saveFinanceData(sample);
  expect(inside().length).toBeGreaterThan(40);
  expect(readable()).toEqual([]);
});

test('dữ liệu bản cũ được mã hóa khi mở, không mất gì', async () => {
  const first = restart().finance;
  await first.loadFinanceData();
  await first.saveFinanceData(sample);
  db.exec('PRAGMA foreign_keys = OFF');
  const { SCHEMA_VERSION } =
    require('../src/storage/database') as typeof import('../src/storage/database');
  expect(SCHEMA_VERSION).toBe(3);
  for (const table of ['settings', 'wallets', 'entries', 'budgets'])
    for (const row of db.prepare('SELECT rowid AS r, * FROM ' + table).all())
      for (const [name, value] of Object.entries(row))
        if (name !== 'r')
          db.prepare(`UPDATE ${table} SET ${name} = ? WHERE rowid = ?`).run(
            unseal(value),
            row.r,
          );
  db.exec(
    'PRAGMA foreign_keys = ON; PRAGMA user_version = 1;' +
      'CREATE INDEX entries_by_date ON entries (date)',
  );
  expect(readable().length).toBeGreaterThan(40);

  const run = fake.run;
  fake.run = async (list: any[]) =>
    run([...list, ['INSERT INTO missing VALUES (1)', []]]);
  await expect(restart().finance.loadFinanceData()).rejects.toThrow();
  expect(readable().length).toBeGreaterThan(40);
  fake.run = run;

  expect(await restart().finance.loadFinanceData()).toEqual(sample);
  expect(readable()).toEqual([]);
  expect(await restart().finance.loadFinanceData()).toEqual(sample);
});

test('chỉ dọn bản lưu cũ sau khi đã đọc lại được dữ liệu', async () => {
  fake.tidy = jest.fn().mockResolvedValue(null);
  await restart().finance.loadFinanceData();
  expect(fake.tidy).not.toHaveBeenCalled();
  await restart().finance.loadFinanceData();
  expect(fake.tidy).toHaveBeenCalledTimes(1);
});

test('máy đang dùng bản 2 được thêm cột trả góp, dữ liệu còn nguyên', async () => {
  const first = restart().finance;
  await first.loadFinanceData();
  const plainSample = {
    ...sample,
    wallets: sample.wallets.map(
      ({ months: _months, interest: _interest, ...w }) => w,
    ),
  };
  await first.saveFinanceData(plainSample);
  db.exec(
    'ALTER TABLE wallets DROP COLUMN months; PRAGMA user_version = 2;' +
      'ALTER TABLE wallets DROP COLUMN interest;',
  );
  const run = fake.run;
  let calls = 0;
  fake.run = async (list: any[]) => {
    if (++calls === 2) throw new Error('mất điện');
    return run(list);
  };
  await expect(restart().finance.loadFinanceData()).rejects.toThrow();
  fake.run = run;
  const again = restart().finance;
  expect(await again.loadFinanceData()).toEqual(plainSample);
  await again.saveFinanceData(sample);
  expect(await restart().finance.loadFinanceData()).toEqual(sample);
});
