import { labels, type Entry, type Data, plain } from './types';
import { day, pretty, money, plainText } from './format';
import type { HistoryEntry } from './debtHistory';
import { uid, transactions, upsert } from './balances';

export type HistoryFilter = {
  kind: 'all' | 'income' | 'expense' | 'debt';
  month: string;
};
export const noFilter = (month = ''): HistoryFilter => ({ kind: 'all', month });

export type EntryDraft = {
  type: 'entry';
  item: Entry;
};

export function createEntryDraft(
  data: Data,
  kind: 'income' | 'expense',
): EntryDraft {
  const accounts = new Set(plain(data).map(w => w.id));
  return {
    type: 'entry',
    item: {
      id: uid(),
      kind,
      amount: 0,
      category: kind === 'income' ? 'salary' : 'food',
      wallet:
        transactions(data).find(e => accounts.has(e.wallet))?.wallet || 'cash',
      date: day(),
      note: '',
    },
  };
}

const texts = new WeakMap<Entry, [written: string, plain: string]>();

export function filterHistoryEntries(
  entries: HistoryEntry[],
  options: {
    scope?: string[];
    kind?: 'income' | 'expense' | 'debt';
    month?: string;
    query: string;
  },
): HistoryEntry[] {
  const query = options.query.toLowerCase().normalize('NFC').trim();
  const unmarked = plainText(query) === query;
  const scope = options.scope && new Set(options.scope);
  const month = options.month?.slice(0, 7);
  return entries.filter(entry => {
    if (scope && !scope.has(entry.id)) return false;
    if (options.kind && (entry.title ? 'debt' : entry.kind) !== options.kind)
      return false;
    if (month && entry.date.slice(0, 7) !== month) return false;
    if (!query) return true;
    let text = texts.get(entry);
    if (text === undefined) {
      const written = [
        entry.title ?? labels[entry.category],
        entry.note,
        entry.amount,
        money(entry.amount),
        pretty(entry.date),
      ]
        .join(' ')
        .toLowerCase()
        .normalize('NFC');
      text = [written, plainText(written)];
      texts.set(entry, text);
    }
    return text[unmarked ? 1 : 0].includes(query);
  });
}

export const withEntry = (data: Data, entry: Entry): Data => ({
  ...data,
  entries: upsert(data.entries, entry),
});
export const withoutEntries = (data: Data, ids: string[]): Data => ({
  ...data,
  entries: data.entries.filter(e => !ids.includes(e.id)),
});
const photos = (data: Data) => data.entries.flatMap(e => e.attachment ?? []);
export function unusedPhotos(before: Data, after: Data): string[] {
  const kept = new Set(photos(after));
  return [...new Set(photos(before))].filter(uri => !kept.has(uri));
}
