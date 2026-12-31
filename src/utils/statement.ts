import { type Data, type Entry, labels, plain } from './types';
import { balance, plus, transferPartner } from './balances';
import { fmt, money, pretty } from './format';
import { debtMoves } from './debtHistory';
import { monthRange } from './reportData';

export type StatementRow = {
  id: string;
  date: string;
  title: string;
  incoming: boolean;
  amount: number;
  left: number;
};
export type Statement = {
  from: string;
  to: string;
  account: string;
  owner?: string;
  opening: number;
  income: number;
  expense: number;
  closing: number;
  rows: StatementRow[];
  matched: boolean;
  code: string;
};

export const ALL_ACCOUNTS = 'all';
export const STATEMENT_NOTE =
  'Lập tự động từ dữ liệu do người dùng nhập. Không phải sao kê ngân hàng, không thay thế chứng từ ngân hàng.';

const change = (e: Entry) => (plus(e) ? e.amount : -e.amount);

function hash(text: string, base: number) {
  let value = 7;
  for (let i = 0; i < text.length; i++)
    value = (value * base + text.charCodeAt(i)) % 35184372088777;
  return value.toString(16).toUpperCase().padStart(12, '0').slice(-6);
}
function checkCode(value: unknown) {
  const text = JSON.stringify(value);
  const all = hash(text, 131) + hash(text, 197);
  return 'GN-' + all.match(/.{4}/g)!.join('-');
}

export function buildStatement(
  data: Data,
  date: string,
  account = ALL_ACCOUNTS,
  owner?: string,
): Statement {
  const { from, to } = monthRange(date);
  const wallets = plain(data).filter(
    w => account === ALL_ACCOUNTS || w.id === account,
  );
  const scope = new Set(wallets.map(w => w.id));
  const homes = new Map(data.entries.map(e => [e.id, e.wallet]));
  const inside = (e: Entry) => {
    const other = e.id.endsWith('-in')
      ? e.id.slice(0, -3) + '-out'
      : e.id.replace(/-out$/, '-in');
    return other !== e.id && scope.has(homes.get(other) ?? '');
  };
  const entries = data.entries.filter(e => scope.has(e.wallet) && !inside(e));
  const net = (list: Entry[]) => list.reduce((n, e) => n + change(e), 0);

  const now = wallets.reduce((n, w) => n + balance(data, w), 0);
  const opening = now - net(entries.filter(e => e.date >= from));
  const partner = transferPartner(data);
  const debts = new Map(debtMoves(data).map(e => [e.id, e.title]));
  let left = opening;
  const rows = entries
    .filter(e => e.date >= from && e.date <= to)
    .sort((a, b) =>
      a.date !== b.date ? (a.date < b.date ? -1 : 1) : a.id < b.id ? -1 : 1,
    )
    .map(e => {
      left += change(e);
      const other = partner(e);
      return {
        id: e.id,
        date: e.date,
        title:
          debts.get(e.id) ??
          (other
            ? (plus(e) ? 'Nhận từ ' : 'Chuyển tới ') + other
            : e.note.trim() || labels[e.category] || 'Chuyển tiền'),
        incoming: plus(e),
        amount: e.amount,
        left,
      };
    });
  const total = (incoming: boolean) =>
    rows.reduce((n, r) => n + (r.incoming === incoming ? r.amount : 0), 0);

  const recorded =
    wallets.reduce((n, w) => n + w.opening, 0) +
    net(entries.filter(e => e.date <= to));
  const name =
    account === ALL_ACCOUNTS ? 'Tất cả tài khoản' : wallets[0]?.name ?? '';
  const result = {
    from,
    to,
    account: name,
    owner,
    opening,
    income: total(true),
    expense: total(false),
    closing: left,
    rows,
  };
  return { ...result, matched: recorded === left, code: checkCode(result) };
}

export const statementStatus = (s: Statement) =>
  s.matched ? 'Số dư khớp' : 'Số dư không khớp';

export function statementText(s: Statement) {
  return [
    'SAO KÊ THU CHI - GENINOTE',
    s.owner && 'Người lập: ' + s.owner,
    'Tài khoản: ' + s.account,
    'Kỳ: ' + pretty(s.from) + ' - ' + pretty(s.to),
    '',
    'Số dư đầu kỳ: ' + money(s.opening),
    'Tổng thu: ' + money(s.income),
    'Tổng chi: ' + money(s.expense),
    'Số dư cuối kỳ: ' + money(s.closing),
    '',
    ...s.rows.map(r =>
      [
        pretty(r.date),
        r.title,
        (r.incoming ? '+' : '−') + fmt(r.amount),
        'còn ' + money(r.left),
      ].join(' | '),
    ),
    ...(s.rows.length ? [''] : []),
    s.matched ? undefined : 'Trạng thái: ' + statementStatus(s),
    'Mã đối chiếu: ' + s.code,
    STATEMENT_NOTE,
  ]
    .filter(line => line !== undefined)
    .join('\n');
}
