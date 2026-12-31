import { useDeferredValue, useMemo, useState } from 'react';
import { type Entry, day } from '../utils';
import { filterHistoryEntries, type HistoryEntry } from '../utils/financeData';
import { noFilter, type HistoryFilter } from '../utils/transactions';

export function useTransactionList(entries: HistoryEntry[], active: boolean) {
  const [filters, setFilters] = useState<HistoryFilter>(() =>
    noFilter(day().slice(0, 7)),
  );
  const [query, search] = useState('');
  const [scope, setScope] = useState<{ ids: string[]; title: string }>();
  const [searching, setSearching] = useState(false);
  const typed = useDeferredValue(query);
  const visible = useMemo(() => {
    if (!active) return [];
    const all = !!typed.trim();
    return filterHistoryEntries(entries, {
      scope: scope?.ids,
      kind: all || filters.kind === 'all' ? undefined : filters.kind,
      month: all ? undefined : filters.month || undefined,
      query: typed,
    });
  }, [active, entries, scope, typed, filters]);
  return {
    filters,
    setFilters,
    query,
    search,
    part: scope?.title,
    searching,
    setSearching: (on: boolean) => {
      setSearching(on);
      if (!on) search('');
    },
    visible,
    showAll: () => setScope(undefined),
    reset: (month?: string, list?: Entry[], title = '') => {
      setScope(list && { ids: list.map(e => e.id), title });
      search('');
      setSearching(false);
      setFilters(noFilter(month));
    },
  };
}
