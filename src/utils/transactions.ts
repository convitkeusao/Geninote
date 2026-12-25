import { labels, type Entry, type Data, plain } from './types';
import { day, pretty, money, plainText } from './format';
import { uid, transactions, upsert } from './balances';

export type HistoryFilter = {
  kind: 'all' | 'income' | 'expense';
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
  entries: Entry[],
  options: {
    scope?: string[];
    kind?: 'income' | 'expense';
    month?: string;
    query: string;
  },
): Entry[] {
  const query = options.query.toLowerCase().normalize('NFC').trim();
  const unmarked = plainText(query) === query;
  const scope = options.scope && new Set(options.scope);
  const month = options.month?.slice(0, 7);
  return entries.filter(entry => {
    if (scope && !scope.has(entry.id)) return false;
    if (options.kind && entry.kind !== options.kind) return false;
    if (month && entry.date.slice(0, 7) !== month) return false;
    if (!query) return true;
    let text = texts.get(entry);
    if (text === undefined) {
      const written = [
        labels[entry.category],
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
export function ownPhotos(data: Data, ids: string[]): string[] {
  const photos = new Set<string>();
  for (const e of data.entries)
    if (e.attachment && ids.includes(e.id)) photos.add(e.attachment);
  if (photos.size)
    for (const e of data.entries)
      if (e.attachment && !ids.includes(e.id)) photos.delete(e.attachment);
  return [...photos];
}
