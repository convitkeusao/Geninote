import { expense, income, type Wallet, type Data, onlineWallet } from './types';
import { day, asDate } from './format';
import { sum, balance, saved } from './balances';

function check(ok: unknown, msg = 'Dữ liệu không hợp lệ') {
  if (!ok) throw new Error(msg);
}
const valid = (n: number) => Number.isSafeInteger(n) && n > 0 && n < 1e15;
const realDates = new Set<string>();
function dateOK(s: string) {
  if (realDates.has(s)) return true;
  const ok =
    typeof s === 'string' &&
    /^\d{4}-\d\d-\d\d$/.test(s) &&
    day(asDate(s)) === s;
  if (ok) realDates.add(s);
  return ok;
}
const photoOK = (uri?: string) =>
  uri === undefined || (typeof uri === 'string' && /^file:\/\//.test(uri));
const expenseKeys = new Set(Object.keys(expense));
const incomeKeys = new Set(Object.keys(income));
const repeats = new Set(['daily', 'weekly', 'monthly', 'yearly']);
export function upgradeWallets(d: Data): Data {
  if (!Array.isArray(d?.wallets)) return d;
  const wallets = d.wallets.map((wallet): Wallet => {
    const { debt, ...rest } = wallet as Wallet & { debt?: boolean };
    return debt ? { ...rest, kind: 'debt' } : rest;
  });
  const online = onlineWallet();
  const alone =
    d.ready &&
    wallets.every(
      w =>
        (w.kind || w.id === 'cash') &&
        w.name.trim().toLowerCase() !== online.name.toLowerCase(),
    );
  return { ...d, wallets: alone ? [...wallets, online] : wallets };
}
export function validate(d: Data) {
  check(
    d.profileName === undefined ||
      (typeof d.profileName === 'string' && d.profileName.length <= 80),
  );
  for (const ids of [d.silent, d.skippedRepeats])
    check(
      ids === undefined ||
        (Array.isArray(ids) && ids.every(x => typeof x === 'string')),
    );
  check(
    d.repeatBudgets === undefined ||
      (Array.isArray(d.repeatBudgets) &&
        d.repeatBudgets.every(x => expenseKeys.has(x))),
  );
  check(
    d.reminderTimes === undefined ||
      (Array.isArray(d.reminderTimes) &&
        d.reminderTimes.length > 0 &&
        d.reminderTimes.every(x => /^([01]\d|2[0-3]):[0-5]\d$/.test(x))),
  );
  check(
    d.noticeTime === undefined ||
      (typeof d.noticeTime === 'string' &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(d.noticeTime)),
  );
  check(
    [d.monthly, d.dueNotices].every(
      v => v === undefined || typeof v === 'boolean',
    ),
  );
  check(
    d.version === 1 &&
      [d.dark, d.ready, d.alerts, d.reminders].every(
        v => typeof v === 'boolean',
      ),
  );
  for (const list of [d.wallets, d.entries, d.goals, d.budgets]) {
    check(
      Array.isArray(list) &&
        list.every(x => typeof x.id === 'string' && x.id.length) &&
        new Set(list.map(x => x.id)).size === list.length,
    );
  }
  check(d.wallets.some(w => w.id === 'cash'));
  for (const list of [d.wallets, d.goals]) {
    check(
      list.every(x => typeof x.name === 'string' && x.name.trim()),
      'Vui lòng nhập tên',
    );
    check(
      new Set(list.map(x => x.name.trim().toLowerCase())).size === list.length,
      'Tên này đã tồn tại',
    );
  }
  const walletIds = new Set(d.wallets.map(w => w.id));
  const goalIds = new Set(d.goals.map(g => g.id));
  for (const e of d.entries) {
    check(photoOK(e.attachment));
    check(e.repeat === undefined || repeats.has(e.repeat));
    check(e.repeatUntil === undefined || dateOK(e.repeatUntil));
    check(valid(e.amount), 'Nhập số tiền lớn hơn 0');
    check(
      dateOK(e.date) && typeof e.note === 'string' && walletIds.has(e.wallet),
    );
    check(
      e.kind === 'income' || e.kind === 'expense'
        ? !e.goal &&
            (e.kind === 'income' ? incomeKeys : expenseKeys).has(e.category)
        : ['deposit', 'withdraw'].includes(e.kind) &&
            e.category === e.kind &&
            (e.goal === undefined || goalIds.has(e.goal)),
    );
  }
  for (const w of d.wallets) {
    check(
      (w.kind === undefined ||
        (['debt', 'lent', 'goal'].includes(w.kind) && w.id !== 'cash')) &&
        (w.kind === 'goal' ? valid(w.target ?? 0) : w.target === undefined) &&
        (w.months === undefined ||
          ((w.kind === 'debt' || w.kind === 'lent') &&
            !!w.due &&
            Number.isInteger(w.months) &&
            w.months >= 2 &&
            w.months <= 120)) &&
        (w.interest === undefined || (!!w.months && valid(w.interest))) &&
        (w.due === undefined || (!!w.kind && dateOK(w.due))) &&
        (w.opening === 0 ||
          valid(
            !w.kind
              ? Math.abs(w.opening)
              : w.kind === 'debt'
              ? -w.opening
              : w.opening,
          )) &&
        typeof w.note === 'string' &&
        typeof w.type === 'string' &&
        typeof w.color === 'string' &&
        /^#[\da-f]{6}$/i.test(w.color),
      w.kind === 'goal' ? 'Kiểm tra số tiền mục tiêu và ngày' : undefined,
    );
    const left = balance(d, w);
    check(
      w.kind === 'debt' ? left <= 0 : left >= 0,
      w.kind === 'debt'
        ? 'Số tiền vượt quá khoản còn phải trả ' + w.name + '.'
        : w.kind === 'lent'
        ? 'Số tiền vượt quá khoản còn phải thu ' + w.name + '.'
        : 'Tài khoản ' + w.name + ' không đủ tiền.',
    );
  }
  for (const g of d.goals) {
    check(
      valid(g.target) &&
        (!g.date || dateOK(g.date)) &&
        typeof g.date === 'string',
      'Kiểm tra số tiền mục tiêu và ngày',
    );
    check(saved(d, g) >= 0, 'Mục tiêu cũ đã rút nhiều hơn số để dành');
  }
  for (const b of d.budgets)
    check(
      expenseKeys.has(b.category) && valid(b.limit) && dateOK(b.month + '-01'),
      'Kiểm tra hạn mức và danh mục',
    );
  check(
    new Set(d.budgets.map(b => b.month + b.category)).size === d.budgets.length,
    'Danh mục đã có ngân sách tháng này',
  );
  check(
    Number.isSafeInteger(
      sum(d.entries) + d.wallets.reduce((n, w) => n + Math.abs(w.opening), 0),
    ),
    'Tổng tiền vượt giới hạn',
  );
  return d;
}
