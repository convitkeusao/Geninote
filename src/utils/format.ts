export const day = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
export const asDate = (s: string) => new Date(s + 'T12:00:00');
export const pretty = (s: string) => s.split('-').reverse().join('/');
export const monthName = (date: string, today = day()) =>
  'Tháng ' +
  Number(date.slice(5, 7)) +
  (date.slice(0, 4) === today.slice(0, 4) ? '' : '/' + date.slice(0, 4));
const longWeekdays = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];
export const fullDate = (date: string) =>
  longWeekdays[asDate(date).getDay()] +
  ', ' +
  Number(date.slice(8)) +
  ' tháng ' +
  Number(date.slice(5, 7));
const weekdayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
export function dayName(date: string, today = day()) {
  if (date === today) return 'Hôm nay';
  const yesterday = asDate(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date === day(yesterday)) return 'Hôm qua';
  const sameYear = date.slice(0, 4) === today.slice(0, 4);
  return (
    weekdayNames[asDate(date).getDay()] +
    ', ' +
    pretty(sameYear ? date.slice(5) : date)
  );
}
export const dayHeading = (date: string, today = day()) =>
  dayName(date, today).replace(
    /^(CN|T\d)/,
    longWeekdays[asDate(date).getDay()],
  );
export const monthTitle = (date: string) => monthName(date, '');
export const fmt = (x: number) =>
  String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const money = (x: number) => fmt(x).replace('-', '−') + ' đ';
export const signed = (x: number, incoming: boolean) =>
  (incoming ? '+' : '−') + money(x);
export const percentOf = (part: number, all: number) =>
  Math.floor((part * 100) / all);
export const plainText = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
export function dueText(due: string, today = day()) {
  const days = Math.round(
    (asDate(due).getTime() - asDate(today).getTime()) / 86_400_000,
  );
  return days > 0
    ? 'Còn ' + days + ' ngày'
    : days === 0
    ? 'Đến hạn hôm nay'
    : 'Quá hạn ' + -days + ' ngày';
}
export const shortDate = (date: string, today: string) =>
  pretty(date.slice(0, 4) === today.slice(0, 4) ? date.slice(5) : date);
