import { fmt, money } from '.';

export const used = (n: number, limit: number) => fmt(n) + ' / ' + money(limit);
export const leftOf = (n: number, limit: number) =>
  (n > limit ? 'Vượt ' : 'Còn ') + money(Math.abs(limit - n));
