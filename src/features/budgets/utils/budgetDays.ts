import { fmt, money } from '../../../domain/domain';

export const used = (n: number, limit: number) => fmt(n) + ' / ' + money(limit);
/** Days left in the month after this one. */
export const daysAfter = (today: string) =>
  new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)), 0).getDate() -
  Number(today.slice(8));
