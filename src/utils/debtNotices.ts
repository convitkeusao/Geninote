import type { Data } from './types';
import { asDate, day, money, pretty } from './format';
import { debtDues, NOTICE_DAYS } from './debts';

export type Notice = {
  key: string;
  at: number;
  title: string;
  text: string;
};
export const DEFAULT_NOTICE_TIME = '08:00';
const OFFSETS = [-NOTICE_DAYS, -1, 0, 1, 3, 7];
const MOST = 100;

function noticeTitle(offset: number, lent: boolean) {
  const what = lent ? 'thu nợ' : 'trả nợ';
  if (offset < 0) return 'Còn ' + -offset + ' ngày đến hạn ' + what;
  return offset
    ? 'Quá hạn ' + what + ' ' + offset + ' ngày'
    : 'Hôm nay đến hạn ' + what;
}

export function debtNotices(data: Data, now = Date.now()): Notice[] {
  if (!data.ready || data.dueNotices === false) return [];
  const [hour, minute] = (data.noticeTime ?? DEFAULT_NOTICE_TIME)
    .split(':')
    .map(Number);
  const list: Notice[] = [];
  for (const due of debtDues(data))
    for (const offset of OFFSETS) {
      const at = asDate(due.date);
      at.setDate(at.getDate() + offset);
      at.setHours(hour, minute, 0, 0);
      if (at.getTime() <= now) continue;
      list.push({
        key: due.id,
        at: at.getTime(),
        title: noticeTitle(offset, due.lent),
        text:
          due.name + ' · ' + money(due.amount) + ' · hạn ' + pretty(due.date),
      });
    }
  return list.sort((a, b) => a.at - b.at).slice(0, MOST);
}

export function shownNoticeKeys(data: Data, today = day()): string[] {
  const until = asDate(today);
  until.setDate(until.getDate() + NOTICE_DAYS);
  if (data.dueNotices === false) return [];
  const near = debtDues(data).filter(x => x.date <= day(until));
  return [...new Set(near.map(x => x.id))];
}
