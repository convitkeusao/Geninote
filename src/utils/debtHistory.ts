import type { Data, Entry, Wallet } from './types';
import { newestFirst, transactions } from './balances';
import { moveName } from './transfers';

export type HistoryEntry = Entry & { title?: string };

const START = /-start-(in|out)$/;
export const startedWallet = (e: Entry) =>
  START.test(e.id) ? e.id.replace(START, '') : undefined;
export const moveNote = (note: string) =>
  note.replace(/^(Chuyển tiền|Nhận chuyển tiền) · ?/, '').trim();

const isDebt = (w: Wallet) => w.kind === 'debt' || w.kind === 'lent';
const made = new WeakMap<Entry, HistoryEntry>();

export function debtMoves(data: Data): HistoryEntry[] {
  const wallets = new Map(data.wallets.map(w => [w.id, w]));
  const halves = new Map(data.entries.map(e => [e.id, e]));
  const list: HistoryEntry[] = [];
  for (const out of data.entries) {
    if (!out.id.endsWith('-out')) continue;
    const into = halves.get(out.id.slice(0, -4) + '-in');
    const from = wallets.get(out.wallet);
    const to = into && wallets.get(into.wallet);
    if (!into || !from || !to || isDebt(from) === isDebt(to)) continue;
    const own = isDebt(from) ? into : out;
    const debt = isDebt(from) ? from : to;
    const title = moveName(from, to, !!startedWallet(out)) + ' · ' + debt.name;
    let item = made.get(own);
    if (item?.title !== title) {
      item = { ...own, title, note: moveNote(own.note) };
      made.set(own, item);
    }
    list.push(item);
  }
  return list;
}
export const historyEntries = (data: Data): HistoryEntry[] =>
  newestFirst([...transactions(data), ...debtMoves(data)]);
