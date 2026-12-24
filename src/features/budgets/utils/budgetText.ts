import { fmt, money } from '../../../domain/domain';

/** "3.240.000 / 4.000.000 đ" */
export const used = (n: number, limit: number) => fmt(n) + ' / ' + money(limit);
/** "Còn 760.000 đ" or "Vượt 150.000 đ" */
export const leftOf = (n: number, limit: number) =>
  (n > limit ? 'Vượt ' : 'Còn ') + money(Math.abs(limit - n));
