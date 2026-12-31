import { fmt, money, pretty } from './format';
import { type Statement, STATEMENT_NOTE, statementStatus } from './statement';

export const PAGE = { width: 595, height: 842 };

type Align = 'left' | 'center' | 'right';
export type Mark =
  | {
      kind: 'text';
      x: number;
      y: number;
      size: number;
      color: string;
      text: string;
      bold: boolean;
      align: Align;
      width: number;
    }
  | {
      kind: 'line';
      x: number;
      y: number;
      x2: number;
      y2: number;
      color: string;
      thick: number;
      round: boolean;
    }
  | {
      kind: 'box';
      x: number;
      y: number;
      width: number;
      height: number;
      radius: number;
      color: string;
    };

const EDGE = 40;
const RIGHT = PAGE.width - EDGE;
const BOTTOM = PAGE.height - 64;
const ROW = 22;
const PROOF = 64;
const INK = '#1F1F1F';
const MUTED = '#444746';
const LINE = '#C4C7C5';
const BLUE = '#0B57D0';
const RED = '#B3261E';
const GREEN = '#256A47';

const text = (
  x: number,
  y: number,
  value: string,
  more: {
    size?: number;
    color?: string;
    bold?: boolean;
    align?: Align;
    width?: number;
  } = {},
): Mark => ({
  kind: 'text',
  x,
  y,
  text: value,
  size: more.size ?? 10,
  color: more.color ?? INK,
  bold: more.bold ?? false,
  align: more.align ?? 'left',
  width: more.width ?? PAGE.width - 2 * EDGE,
});
const line = (
  x: number,
  y: number,
  x2: number,
  y2: number,
  color = LINE,
  thick = 0.5,
  round = false,
): Mark => ({ kind: 'line', x, y, x2, y2, color, thick, round });

const logo = (x: number, y: number): Mark[] => [
  line(x, y, x, y + 20, '#2F84FF', 7, true),
  line(x + 18, y, x + 18, y + 20, '#0ABF5B', 7, true),
  line(x, y, x + 18, y + 20, '#FFC400', 7, true),
];

const columns = { title: 92, income: 345, expense: 445, left: RIGHT - 8 };
const tableHead = (y: number): Mark[] => {
  const head = (x: number, value: string, align: Align = 'left') =>
    text(x, y + 15, value, { size: 9, bold: true, color: MUTED, align });
  return [
    {
      kind: 'box',
      x: EDGE,
      y,
      width: RIGHT - EDGE,
      height: ROW,
      radius: 6,
      color: '#F0F4F9',
    },
    head(EDGE + 8, 'Ngày'),
    head(columns.title, 'Nội dung'),
    head(columns.income, 'Thu', 'right'),
    head(columns.expense, 'Chi', 'right'),
    head(columns.left, 'Số dư', 'right'),
  ];
};

function firstPage(s: Statement, today: string): Mark[] {
  const facts = [
    ['Người lập', s.owner || 'Chưa đặt tên'],
    ['Tài khoản', s.account],
    ['Kỳ sao kê', pretty(s.from) + ' – ' + pretty(s.to)],
    ['Ngày lập', pretty(today)],
  ];
  const totals: [string, string, string][] = [
    ['Số dư đầu kỳ', money(s.opening), INK],
    ['Tổng thu', '+' + money(s.income), GREEN],
    ['Tổng chi', '−' + money(s.expense), INK],
    [
      s.to > today ? 'Cuối kỳ (tạm tính)' : 'Số dư cuối kỳ',
      money(s.closing),
      BLUE,
    ],
  ];
  const cell = (RIGHT - EDGE) / totals.length;
  return [
    ...logo(EDGE + 4, 46),
    text(EDGE + 36, 61, 'Addon GeniNote', { size: 13, bold: true }),
    text(RIGHT, 61, 'SAO KÊ THU CHI', {
      size: 16,
      bold: true,
      color: BLUE,
      align: 'right',
    }),
    line(EDGE, 84, RIGHT, 84),
    ...facts.flatMap(([label, value], i) => {
      const x = i % 2 ? 310 : EDGE;
      const y = 106 + Math.floor(i / 2) * 20;
      return [
        text(x, y, label, { color: MUTED, width: 70 }),
        text(x + 72, y, value, { bold: true, width: 170 }),
      ];
    }),
    {
      kind: 'box',
      x: EDGE,
      y: 144,
      width: RIGHT - EDGE,
      height: 54,
      radius: 12,
      color: '#D3E3FD',
    },
    ...totals.flatMap(([label, value, color], i) => {
      const x = EDGE + i * cell + 12;
      return [
        text(x, 165, label, { size: 9, color: MUTED, width: cell - 16 }),
        text(x, 184, value, { size: 12, bold: true, color, width: cell - 16 }),
      ];
    }),
  ];
}

export function statementPages(s: Statement, today: string): Mark[][] {
  const pages: Mark[][] = [[...firstPage(s, today), ...tableHead(214)]];
  let y = 214 + ROW;
  const next = (head: boolean) => {
    pages.push(head ? tableHead(EDGE) : []);
    y = EDGE + (head ? ROW : 0);
  };
  for (const r of s.rows) {
    if (y + ROW > BOTTOM) next(true);
    const amount = fmt(r.amount);
    pages[pages.length - 1].push(
      text(EDGE + 8, y + 15, pretty(r.date.slice(5)), { color: MUTED }),
      text(columns.title, y + 15, r.title.replace(/\s+/g, ' '), { width: 170 }),
      r.incoming
        ? text(columns.income, y + 15, amount, { color: GREEN, align: 'right' })
        : text(columns.expense, y + 15, amount, { align: 'right' }),
      text(columns.left, y + 15, fmt(r.left).replace('-', '−'), {
        align: 'right',
        bold: true,
      }),
      line(EDGE, y + ROW, RIGHT, y + ROW),
    );
    y += ROW;
  }
  if (!s.rows.length) {
    pages[0].push(
      text(EDGE + 8, y + 15, 'Không có giao dịch trong kỳ', { color: MUTED }),
    );
    y += ROW;
  }
  if (y + PROOF > BOTTOM) next(false);
  pages[pages.length - 1].push(
    text(EDGE, y + 36, 'Mã đối chiếu', { color: MUTED }),
    text(EDGE + 90, y + 36, s.code, { bold: true }),
    ...(s.matched
      ? []
      : [
          text(EDGE, y + 56, 'Trạng thái', { color: MUTED }),
          text(EDGE + 90, y + 56, statementStatus(s), {
            bold: true,
            color: RED,
          }),
        ]),
  );
  return pages.map((marks, i) => [
    ...marks,
    line(EDGE, PAGE.height - 50, RIGHT, PAGE.height - 50),
    text(EDGE, PAGE.height - 36, STATEMENT_NOTE, { size: 8, color: MUTED }),
    text(EDGE, PAGE.height - 23, s.code, { size: 8, color: MUTED }),
    text(RIGHT, PAGE.height - 23, `Trang ${i + 1}/${pages.length}`, {
      size: 8,
      color: MUTED,
      align: 'right',
    }),
  ]);
}

export const statementFile = (s: Statement) =>
  'sao-ke-' + s.from.slice(0, 7) + '-' + s.code + '.pdf';
