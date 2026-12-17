import type { DebtKind } from './debts';
import { asDate, day, money, pretty } from '../../../domain/domain';
import { findWordNumber, parseVoiceAmount } from '../../../domain/parser';

// Turns a debt notebook page into records. One line is one debt:
//   "Nam nợ 200k"            -> Nam owes me
//   "mượn chị Hoa 1tr5"      -> I owe chị Hoa
//   "Tuấn 300k tiền cơm 5/12, hẹn 20/12"
// Nothing is saved from here directly: the user reviews every line first.

export type DebtNote = {
  id: string;
  kind: DebtKind;
  name: string;
  amount: number;
  /** Why, and when it was written down. */
  note: string;
  due?: string;
  /** False when something was guessed and deserves a second look. */
  sure: boolean;
  /** The name and amount were read without guessing; the side may still be one. */
  clear: boolean;
  /** The line says it was already paid. */
  paid: boolean;
  /** "Hà trả 300k": money paid back on a debt already in the book. */
  repay: boolean;
};

const DATE = '(\\d{1,2})[/.-](\\d{1,2})(?:[/.-](\\d{4}|\\d{2}))?';
const DUE = new RegExp(
  '(?:hạn(?: trả)?|hẹn(?: trả)?|han|hen|trả trước|trước|đến)\\s*:?\\s*(?:ngày\\s*)?' +
    DATE,
  'i',
);
// Without a keyword only "5/12" counts, because "1.5" and "1-2" are usually amounts.
const WRITTEN =
  /(?:ngày\s*)?(?:^|[^\d])(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?!\d)/i;
// A promise without a date: "hẹn thứ 6", "hẹn cuối tháng". Kept as a note.
const VAGUE_DUE =
  /(?:hẹn|hen|hạn|han)(?: trả| tra)?\s+(?:(?:thứ|thu)\s*[2-7]|chủ nhật|chu nhat|cuối (?:tuần|tháng)|đầu tháng|tuần sau|tháng sau)/i;
const PAID =
  /đã trả(?: hết| xong)?|trả (?:rồi|xong|hết)|đã thu|xong rồi|da tra/i;
// "đã trả 400k" with an amount: part of the debt was paid back.
const AMOUNT = '\\d[\\d.,]*\\s*(?:triệu|tr|nghìn|ngàn|k|đồng|đ)?(?![a-zÀ-ỹ])';
const PART_PAID = new RegExp(
  '[,;]?\\s*(?:đã|da)\\s+(?:trả|tra|đưa|dua|thu)(?:\\s+(?:lại|lai|bớt|bot|trước|truoc|được|duoc))?\\s*(' +
    AMOUNT +
    ')',
  'i',
);
const PHONE = /(?:(?:sđt|sdt|đt|dt)\s*:?\s*)?(?:^|\s)0\d{8,10}(?=\s|$)/gi;
const MONEY =
  /\d[\d.,]*\s*(?:triệu|tr|nghìn|ngàn|k|tỷ|tỉ|ty|đồng|đ|vnđ|vnd)?(?![a-zÀ-ỹ])(?:\s*(?:rưỡi|\d+)(?:\s*(?:k|nghìn|ngàn))?)?(?:\s*(?:đồng|đ|vnđ|vnd)(?![a-zÀ-ỹ]))?/gi;
const REASON =
  /\s(?:tiền|mua|vì|để|ăn|uống|đi|góp|cà phê|cafe|bán chịu|mua chịu|lấy chịu|cho chịu)\s|\s[-–:(]\s*/i;
// Lines that sum up or name the page are not debts.
const NOT_A_DEBT =
  /^\s*(?:tổng(?: cộng)?|tong(?: cong)?|cộng|cong|sổ nợ|so no|ghi chú|ghi chu)(?![a-zÀ-ỹ])/i;
const FILLERS = new Set(
  (
    'cho vay mượn nợ thiếu còn đang lại của mình tôi tớ tui phải trả ' +
    'hạn hẹn ngày lấy là thì đồng chịu ' +
    'no muon thieu con dang toi tra phai han hen ' +
    'sđt sdt đt dt x × * + ='
  ).split(' '),
);
// "minh" stays out of FILLERS: without accents it is also the name Minh.
// Slang on paper: "2 củ" is 2 million, "5 lít" and "5 xị" are 500 thousand.
const SLANG: Record<string, number> = {
  củ: 1_000_000,
  cu: 1_000_000,
  lít: 100_000,
  lit: 100_000,
  xị: 100_000,
  xi: 100_000,
};

/** The amount of one written figure; "200" alone means 200 thousand on paper. */
function figure(token: string): number {
  const value = parseVoiceAmount(token) ?? 0;
  return value && value < 1000 && !/\d[.,]\d{3}/.test(token)
    ? value * 1000
    : value;
}

/** Slang, sums and "x 3" become one plain figure, so the rest reads it as usual. */
function arithmetic(line: string): { line: string; guessed: boolean } {
  let guessed = false;
  line = line.replace(
    /(\d+(?:[.,]\d+)?)\s*(củ|cu|lít|lit|xị|xi)(?![a-zÀ-ỹ])/gi,
    (_, n: string, unit: string) =>
      Math.round(parseFloat(n.replace(',', '.')) * SLANG[unit.toLowerCase()]) +
      ' đồng',
  );
  const sum = new RegExp(AMOUNT + '(?:\\s*\\+\\s*' + AMOUNT + ')+', 'gi');
  line = line.replace(sum, all => {
    guessed = true;
    return all.split('+').reduce((n, part) => n + figure(part), 0) + ' đồng';
  });
  const times = new RegExp(
    '(' +
      AMOUNT +
      ')\\s*[x×*]\\s*(\\d{1,3})(?![\\d.,])(?!\\s*(?:k|tr|nghìn|ngàn|triệu|đ))',
    'gi',
  );
  line = line.replace(times, (_, amount: string, count: string) => {
    guessed = true;
    return figure(amount) * Number(count) + ' đồng';
  });
  return { line, guessed };
}

/** Reads "5/12" as a real date: due dates look ahead, written dates look back. */
function toDate(match: RegExpExecArray, today: string, ahead: boolean) {
  const [, d, m, y] = match;
  const thisYear = Number(today.slice(0, 4));
  const build = (year: number) =>
    [year, m.padStart(2, '0'), d.padStart(2, '0')].join('-');
  let date = build(y ? Number(y.length === 2 ? '20' + y : y) : thisYear);
  // A due date a few weeks back is overdue; one long past means next year.
  const daysBack =
    (asDate(today).getTime() - asDate(date).getTime()) / 86_400_000;
  if (!y && ahead && daysBack > 60) date = build(thisYear + 1);
  if (!y && !ahead && date > today) date = build(thisYear - 1);
  return day(asDate(date)) === date ? date : undefined;
}

const ME = '(?:mình|minh|tôi|toi|tớ|tui)';
const OWE = '(?:nợ|no|thiếu|thieu|vay|mượn|muon)';
function direction(line: string): DebtKind | undefined {
  const s = ' ' + line.toLowerCase().replace(/\s+/g, ' ').trim() + ' ';
  const has = (pattern: string) => new RegExp(pattern).test(s);
  // A shop that lets me take goods now and pay later.
  if (has(' (?:bán chịu|ban chiu|cho chịu|mua chịu|lấy chịu|ghi sổ) '))
    return 'debt';
  if (has(' cho ' + ME + ' (?:vay|mượn|muon|nợ|no) ')) return 'debt';
  if (has('^ ' + ME + '? ?cho (?:\\S+ ){0,4}?(?:vay|mượn|muon|nợ|no) '))
    return 'lent';
  if (
    has(
      '^ (?:' +
        ME +
        ' )?(?:(?:còn|con|đang|dang|phải|phai) )*(?:' +
        OWE.slice(3, -1) +
        '|trả|tra) ',
    )
  )
    return 'debt';
  if (has(' ' + OWE + ' ')) return 'lent';
  return undefined;
}

/** "Hà trả 300k": someone paid back. "Mình trả Lan 300k": I paid back. */
function repayment(line: string): DebtKind | undefined {
  const s = ' ' + line.toLowerCase().replace(/\s+/g, ' ').trim() + ' ';
  if (new RegExp(' ' + OWE + ' | (?:phải|phai|cần|can) (?:trả|tra) ').test(s))
    return undefined;
  if (new RegExp('^ (?:' + ME + ' )?(?:đã |da )?(?:trả|tra) ').test(s))
    return 'debt';
  if (/^ \S+(?: \S+){0,3}? (?:đã |da )?(?:trả|tra|đưa|dua|gửi|gui) /.test(s))
    return 'lent';
  return undefined;
}

/** A line such as "Người ta nợ mình:" sets the direction for the lines under it. */
function heading(line: string): DebtKind | undefined {
  const s =
    ' ' +
    line
      .toLowerCase()
      .replace(/[:.\s]+/g, ' ')
      .trim() +
    ' ';
  if (/ nợ người ta | phải trả | (?:mình|tôi) (?:còn |đang )?nợ /.test(s))
    return 'debt';
  if (
    / (?:người ta|họ|khách|bạn bè|ai) (?:còn |đang )?nợ | cho (?:vay|mượn) | nợ mình /.test(
      s,
    )
  )
    return 'lent';
  return undefined;
}

/** True when a piece of a line has its own amount and something like a name. */
function standsAlone(part: string) {
  if (PART_PAID.test(part) || PAID.test(part)) return false;
  const rest = part.replace(DUE, ' ').replace(WRITTEN, ' ');
  const money =
    /\d[\d.,]*\s*(?:triệu|tr|nghìn|ngàn|k|củ|lít|xị|đồng|đ)(?![a-zÀ-ỹ])|\d{4,}|\d{1,3}(?:[.,]\d{3})+/i.test(
      rest,
    );
  const words = rest
    .replace(MONEY, ' ')
    .split(/[\s,;:()=.]+/)
    .filter(word => /[a-zÀ-ỹ]/i.test(word) && !FILLERS.has(word.toLowerCase()));
  return money && words.length > 0;
}

/** "TUẤN" becomes "Tuấn"; a name already written with care is left as is. */
function tidyName(name: string) {
  const shouting = name === name.toUpperCase() && /[A-ZÀ-Ỹ]{2}/.test(name);
  const words = shouting ? name.toLowerCase().split(' ') : name.split(' ');
  const out = shouting
    ? words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
    : name.charAt(0).toUpperCase() + name.slice(1);
  return out.slice(0, 60);
}

export function parseDebtNotes(
  text: string,
  fallback: DebtKind,
  today = day(),
): { notes: DebtNote[]; skipped: string[] } {
  const notes: DebtNote[] = [];
  const skipped: string[] = [];
  let section: DebtKind | undefined;
  text
    .normalize('NFC')
    .split(/\r?\n/)
    .forEach((raw, index) => {
      // Bullets and list numbers: "- ", "• ", "3) ", "2. "
      const source = raw
        .trim()
        .replace(/^[-–•*+·]+\s*/, '')
        .replace(/^\d{1,2}[.)]\s+/, '')
        .trim();
      if (!source) return;
      const title = heading(source);
      if (NOT_A_DEBT.test(source)) {
        if (title) section = title;
        else skipped.push(source);
        return;
      }
      // "Khánh nợ 200k, Vy nợ 100k": two people on one line.
      const parts = source.split(/\s*[;,]\s+/);
      const pieces =
        parts.length > 1 && parts.every(standsAlone) ? parts : [source];
      let found = false;
      pieces.forEach((piece, n) => {
        const note = readOne(piece, today);
        if (!note) return;
        found = true;
        const kind = note.kind ?? section ?? fallback;
        notes.push({
          ...note,
          id: index + '.' + n,
          kind,
          clear: note.sure,
          sure: note.sure && (!!note.kind || !!section),
        });
      });
      if (found) return;
      if (title) section = title;
      else skipped.push(source);
    });
  return { notes, skipped };
}

/** One debt from one piece of a line, or null when there is no amount in it. */
function readOne(
  source: string,
  today: string,
): (Omit<DebtNote, 'id' | 'kind' | 'clear'> & { kind?: DebtKind }) | null {
  const math = arithmetic(' ' + source + ' ');
  let line = math.line;
  let sure = !math.guessed;
  const notes: string[] = [];

  let partPaid = 0;
  const part = PART_PAID.exec(line);
  if (part) {
    partPaid = figure(part[1]);
    line = line.replace(part[0], ' ');
  }
  const paid = !partPaid && PAID.test(line);
  line = line.replace(PAID, ' ').replace(PHONE, ' ');
  // "tháng 12" names a month, not an amount.
  line = line.replace(
    /(?:tháng|thang)\s+\d{1,2}(?:\s*[/.-]\s*\d{2,4})?/gi,
    ' ',
  );

  const vague = VAGUE_DUE.exec(line);
  if (vague) {
    notes.push(vague[0].trim());
    line = line.replace(vague[0], ' ');
  }
  const dueMatch = DUE.exec(line);
  const due = dueMatch ? toDate(dueMatch, today, true) : undefined;
  if (dueMatch) {
    line = line.replace(dueMatch[0], ' ');
    if (!due) sure = false;
  }
  const writtenMatch = WRITTEN.exec(line);
  const written = writtenMatch ? toDate(writtenMatch, today, false) : undefined;
  if (writtenMatch) line = line.replace(writtenMatch[0], ' ');

  const raw = parseVoiceAmount(line) ?? 0;
  if (!raw) return null;
  let amount = raw;
  // On paper "Nam 200" means 200 thousand.
  if (amount < 1000) {
    amount *= 1000;
    sure = false;
  } else if (amount < 10_000) sure = false;
  if (partPaid) {
    notes.push('đã trả ' + money(partPaid));
    amount = Math.max(0, amount - partPaid);
  }

  // A number written in words is the amount, unless it is part of a name like "Cô Ba".
  const words = findWordNumber(line);
  if (words && (words.value >= 100 || words.value === raw))
    line = line.slice(0, words.start) + ' ' + line.slice(words.end);
  line = line.replace(MONEY, ' ');

  const repay = repayment(line);
  const kind = repay ?? direction(line);
  const cut = REASON.exec(line);
  const clean = (piece: string) =>
    piece
      .split(/[\s,;:()=.]+/)
      .filter(word => word && !FILLERS.has(word.toLowerCase()))
      .join(' ')
      .replace(/\s*(?:đưa|dua|gửi|gui)$/i, '')
      .trim();
  let name = clean(cut ? line.slice(0, cut.index) : line);
  let reason = cut
    ? line
        .slice(cut.index)
        .replace(/[\s,;:()–-]+/g, ' ')
        .trim()
    : '';
  // "nợ tiền Hoa 50k": the name comes after the word for money.
  if (!name && reason) {
    name = clean(reason.replace(/^(?:tiền|mua|vì|để)\s+/i, ''));
    reason = '';
  }
  if (!name) {
    name = 'Chưa rõ tên';
    sure = false;
  }
  return {
    kind,
    name: tidyName(name),
    amount,
    note: [reason, ...notes, written && pretty(written)]
      .filter(Boolean)
      .join(' · '),
    due,
    sure,
    paid: paid || (!!partPaid && amount === 0),
    repay: !!repay,
  };
}
