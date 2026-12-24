import { useDeferredValue, useMemo, useState } from 'react';
import { type Entry, day } from '../../domain/domain';
import { filterHistoryEntries } from '../../domain/finance';
import { noFilter, type HistoryFilter } from '../../features/entries';

/** What the history shows: search and filters. */
export function useHistoryList(entries: Entry[], active: boolean) {
  // The history opens on this month.
  const [filters, setFilters] = useState<HistoryFilter>(() =>
    noFilter(day().slice(0, 7)),
  );
  const [query, search] = useState('');
  /** Only these entries, when opened from a report or from Home. */
  const [scope, setScope] = useState<{ ids: string[]; title: string }>();
  const [searching, setSearching] = useState(false);
  // Typing stays smooth: the list may lag a moment behind the search box.
  const typed = useDeferredValue(query);
  const visible = useMemo(() => {
    if (!active) return [];
    // The filters are out of sight while searching, so they do not count.
    const all = !!typed.trim();
    // Already newest first.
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
    /** What these entries are, such as "Giải trí · Tháng 12". */
    part: scope?.title,
    searching,
    /** Closing the search box also empties it. */
    setSearching: (on: boolean) => {
      setSearching(on);
      if (!on) search('');
    },
    visible,
    showAll: () => setScope(undefined),
    /** Starts over, on one month or on the given entries only. */
    reset: (month?: string, list?: Entry[], title = '') => {
      setScope(list && { ids: list.map(e => e.id), title });
      search('');
      setSearching(false);
      setFilters(noFilter(month));
    },
  };
}
