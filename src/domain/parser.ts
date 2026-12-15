enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

export interface ParsedVoiceTransaction {
  type: TransactionType;
  amount: number;
  categoryId: string;
  note: string;
}

function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, ' ');
}

const WORD_DIGITS: Record<string, number> = {
  không: 0,
  một: 1,
  mốt: 1,
  hai: 2,
  ba: 3,
  bốn: 4,
  tư: 4,
  năm: 5,
  lăm: 5,
  sáu: 6,
  bảy: 7,
  tám: 8,
  chín: 9,
  mười: 10,
};

/** Bắt số dạng "1 triệu 200" (=1.200.000), "1 triệu rưỡi" (=1.500.000), "5 triệu 2" (=5.200.000).
 * Phần lẻ sau "triệu" quy đổi theo số chữ số - đúng cách người Việt hay nói tắt: 1 chữ số = phần
 * trăm nghìn (x100.000, vd "5 triệu 2" = 5,2 triệu), 2 chữ số = phần chục nghìn (x10.000),
 * 3 chữ số trở lên = hàng nghìn (x1.000, vd "1 triệu 200" = 1.200.000). */
function parseMillionPlusThousand(t: string): number | null {
  // "triệu" phải thử trước "tr" - nếu để "tr" trước, regex khớp xong "tr" là dừng luôn (vì phần
  // còn lại đều optional), không bao giờ đọc tiếp "iệu" lẫn số lẻ phía sau (vd "1 triệu 200" bị
  // cụt thành "1 tr" -> chỉ ra 1.000.000, mất luôn phần dư 200.000).
  // "tr" phải đứng riêng hoặc liền số ("1tr5"), nếu không "2 trà sữa" sẽ thành 2 triệu.
  const m = t.match(
    /(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)(?![a-zÀ-ỹ])\s*(rưỡi|\d+)?\s*(k|nghìn|ngàn)?(?![a-zÀ-ỹ])/,
  );
  if (!m) return null;
  const millions = parseFloat(m[1].replace(',', '.'));

  let rest = 0;
  if (m[2] === 'rưỡi') {
    rest = 500_000;
  } else if (m[2]) {
    const scale = m[3]
      ? 1_000
      : m[2].length === 1
      ? 100_000
      : m[2].length === 2
      ? 10_000
      : 1_000;
    rest = Number(m[2]) * scale;
  }

  return Math.round(millions * 1_000_000 + rest);
}

/** "1 tỷ 200 triệu", "2 tỷ rưỡi", "2 tỷ 3" (= 2,3 tỷ). */
function parseBillion(t: string): number | null {
  const m = t.match(
    /(\d+(?:[.,]\d+)?)\s*(?:tỷ|tỉ|ty)(?![a-z0-9À-ỹ])\s*(rưỡi|\d{1,3}$)?/u,
  );
  if (!m) return null;
  const rest =
    m[2] === 'rưỡi'
      ? 500_000_000
      : m[2]
      ? Number(m[2].padEnd(3, '0')) * 1_000_000
      : parseMillionPlusThousand(t.slice(m.index! + m[0].length)) ?? 0;
  return Math.round(parseFloat(m[1].replace(',', '.')) * 1_000_000_000 + rest);
}

function parseDigitWithUnit(t: string): number | null {
  // "\b" (word boundary) của JS chỉ hiểu ký tự ASCII (a-z0-9_) - "tỷ" kết thúc bằng "ỷ" có dấu
  // nên "\b" sau nó KHÔNG BAO GIỜ khớp, khiến toàn bộ số tiền nói theo tỷ bị bỏ qua hoàn toàn
  // (vd "1 tỷ" rơi xuống tận parseBareDigits và bị hiểu nhầm thành "1"). Dùng lookahead xét
  // Unicode letter/number thay cho "\b" để hoạt động đúng với từ có dấu.
  const thousand = t.match(
    /(\d+(?:[.,]\d+)?)\s*(?:k|nghìn|ngàn)(?![a-z0-9À-ỹ])/u,
  );
  if (thousand)
    return Math.round(parseFloat(thousand[1].replace(',', '.')) * 1000);

  return null;
}

/** Số trần có/không dấu phân cách hàng nghìn - vd "200.000", "1,500,000", "50000".
 * Câu nói thường lẫn nhiều số khác ngoài số tiền (số lượng, ngày tháng...) - lấy số LỚN NHẤT
 * tìm được thay vì số đầu tiên, vì số tiền hầu như luôn lớn hơn hẳn các số lượng/ngày tháng
 * thường đi kèm (vd "mua 2 áo hết 200000" phải nhận ra 200000, không phải 2). */
function parseBareDigits(t: string): number | null {
  const matches = t.match(/\d[\d.,]*/g);
  if (!matches) return null;

  const numbers = matches
    .map(raw => Number(raw.replace(/[.,]/g, '')))
    .filter(num => Number.isFinite(num) && num > 0);

  return numbers.length > 0 ? Math.max(...numbers) : null;
}

const WORD_UNITS: Record<string, number> = {
  nghìn: 1_000,
  ngàn: 1_000,
  triệu: 1_000_000,
  tỷ: 1_000_000_000,
  tỉ: 1_000_000_000,
};
const WORD_PARTS = ['mươi', 'trăm', 'linh', 'lẻ', 'rưỡi'];

/** Tính một chuỗi từ chỉ số: "hai mươi lăm nghìn", "một triệu hai", "ba trăm rưỡi".
 * Trả về null nếu không có đơn vị nào, vì "năm", "ba", "hai" đứng một mình thường là từ khác. */
function wordsToNumber(words: string[]): number | null {
  let total = 0;
  let group = 0;
  let digit: number | null = null;
  let unit = 0;
  let measured = false;
  for (const word of words) {
    if (word in WORD_UNITS) {
      unit = WORD_UNITS[word];
      total += (group + (digit ?? 0) || 1) * unit;
      group = 0;
      digit = null;
      measured = true;
    } else if (word === 'mười' || word === 'mươi') {
      group += word === 'mười' ? 10 : (digit ?? 1) * 10;
      digit = null;
      measured = true;
    } else if (word === 'trăm') {
      group += (digit ?? 1) * 100;
      digit = null;
      measured = true;
    } else if (word === 'rưỡi') {
      if (unit) total += unit / 2;
      else group += 50;
    } else if (word in WORD_DIGITS) digit = WORD_DIGITS[word];
  }
  if (!measured) return null;
  const tail = group + (digit ?? 0);
  // "một triệu hai" = 1.200.000, "một triệu hai trăm" = 1.200.000
  if (tail && unit >= 1_000_000)
    total += group ? tail * (unit / 1_000) : tail * (unit / 10);
  else total += tail;
  return total || null;
}

/** Cụm số viết bằng chữ có giá trị lớn nhất trong câu, kèm vị trí để cắt ra khỏi câu. */
export function findWordNumber(
  text: string,
): { value: number; start: number; end: number } | null {
  let best: { value: number; start: number; end: number } | null = null;
  let run: { word: string; start: number; end: number }[] = [];
  const close = () => {
    const value = wordsToNumber(run.map(item => item.word));
    if (value && (!best || value > best.value))
      best = { value, start: run[0].start, end: run[run.length - 1].end };
    run = [];
  };
  const tokens = /[^\s,.;:!?()]+/g;
  for (let m = tokens.exec(text); m; m = tokens.exec(text)) {
    const word = m[0].toLowerCase();
    const starts = word in WORD_DIGITS;
    const continues = word in WORD_UNITS || WORD_PARTS.includes(word);
    if (starts || (continues && run.length))
      run.push({ word, start: m.index, end: m.index + m[0].length });
    else if (run.length) close();
  }
  if (run.length) close();
  return best;
}

/** Trích số tiền từ câu nói - thử lần lượt các dạng phổ biến nhất trước, trả về null nếu không tìm thấy số nào */
export function parseVoiceAmount(rawText: string): number | null {
  const t = normalize(rawText);
  const words = findWordNumber(t)?.value ?? 0;
  return (
    parseBillion(t) ??
    parseMillionPlusThousand(t) ??
    parseDigitWithUnit(t) ??
    // "2 áo hai trăm nghìn": số viết bằng chữ có đơn vị đáng tin hơn chữ số trần.
    (words >= 1_000 ? words : null) ??
    parseBareDigits(t) ??
    (words || null)
  );
}

/** Xác định loại giao dịch từ từ khoá trong câu nói - mặc định là Chi tiêu nếu không khớp từ khoá nào khác */
export function detectVoiceTransactionType(rawText: string): TransactionType {
  const t = normalize(rawText);

  if (
    /nhận|lương|thưởng|thu nhập|được tặng|hoàn tiền|làm thêm|cổ tức|lì xì/.test(
      t,
    )
  )
    return TransactionType.INCOME;
  return TransactionType.EXPENSE;
}

interface CategoryKeywords {
  id: string;
  keywords: string[];
}

const EXPENSE_KEYWORDS: CategoryKeywords[] = [
  {
    id: 'food',
    keywords: [
      'ăn sáng',
      'ăn trưa',
      'ăn tối',
      'ăn vặt',
      'ăn uống',
      'cà phê',
      'cafe',
      'trà sữa',
      'nhậu',
      'quán ăn',
      'đi ăn',
      'ăn',
    ],
  },
  {
    id: 'transport',
    keywords: [
      'đổ xăng',
      'xăng xe',
      'xăng',
      'taxi',
      'grab',
      'xe ôm',
      'di chuyển',
      'vé xe',
      'gửi xe',
    ],
  },
  {
    id: 'shopping',
    keywords: ['mua sắm', 'mua đồ', 'quần áo', 'giày dép', 'mỹ phẩm', 'mua'],
  },
  {
    id: 'utilities',
    keywords: [
      'hóa đơn',
      'tiền điện',
      'tiền nước',
      'tiền internet',
      'wifi',
      'tiền điện thoại',
      'cước',
    ],
  },
  { id: 'housing', keywords: ['tiền nhà', 'thuê nhà', 'sửa nhà'] },
  {
    id: 'entertainment',
    keywords: ['xem phim', 'giải trí', 'du lịch', 'chơi game'],
  },
  {
    id: 'health',
    keywords: ['tiền thuốc', 'khám bệnh', 'bệnh viện', 'bác sĩ', 'sức khỏe'],
  },
  { id: 'education', keywords: ['học phí', 'tiền học', 'sách vở', 'khóa học'] },
  {
    id: 'relationships',
    keywords: ['sinh nhật', 'đám cưới', 'đám tiệc', 'tụ tập bạn bè'],
  },
  { id: 'family', keywords: ['cho bố mẹ', 'cho con', 'gia đình'] },
];

const INCOME_KEYWORDS: CategoryKeywords[] = [
  { id: 'salary', keywords: ['lương'] },
  { id: 'side_hustle', keywords: ['làm thêm', 'freelance'] },
  { id: 'investment_income', keywords: ['tiền lãi', 'cổ tức', 'đầu tư'] },
  {
    id: 'allowance_gift',
    keywords: ['tiền thưởng', 'được thưởng', 'lì xì', 'được tặng', 'được cho'],
  },
];

/** Danh mục "Khác" của mỗi loại giao dịch - dùng khi không khớp từ khoá nào, đúng tinh thần "chưa phân loại" */
const FALLBACK_CATEGORY_BY_TYPE: Record<TransactionType, string> = {
  [TransactionType.EXPENSE]: 'other_expense',
  [TransactionType.INCOME]: 'other_income',
};

/** Khớp trọn từ: "xăng" không được tính là có chữ "ăn". */
function hasWord(text: string, word: string): boolean {
  const letter = /[a-z0-9À-ỹ]/;
  for (let i = text.indexOf(word); i >= 0; i = text.indexOf(word, i + 1))
    if (
      !letter.test(text[i - 1] ?? ' ') &&
      !letter.test(text[i + word.length] ?? ' ')
    )
      return true;
  return false;
}

export function matchVoiceCategory(
  rawText: string,
  type: TransactionType,
): string {
  const t = normalize(rawText);
  const table =
    type === TransactionType.EXPENSE
      ? EXPENSE_KEYWORDS
      : type === TransactionType.INCOME
      ? INCOME_KEYWORDS
      : [];

  for (const { id, keywords } of table) {
    if (keywords.some(kw => hasWord(t, kw))) return id;
  }

  return FALLBACK_CATEGORY_BY_TYPE[type];
}

/** Phân tích câu nói thành 1 giao dịch - trả về null nếu không tìm được số tiền nào (không thể tạo giao dịch thiếu số tiền) */
export function parseVoiceTransaction(
  rawText: string,
): ParsedVoiceTransaction | null {
  const amount = parseVoiceAmount(rawText);
  if (!amount) return null;

  const type = detectVoiceTransactionType(rawText);
  const categoryId = matchVoiceCategory(rawText, type);

  return { type, amount, categoryId, note: rawText.trim() };
}
