import { useDeferredValue, useMemo, useState } from 'react';
import { type Entry, day } from '../../domain/domain';
import { filterHistoryEntries } from '../../domain/finance';
import { noFilter, type HistoryFilter } from '../../features/entries';

/** What the history shows: search, filters and the chosen calendar day. */
export function useHistoryList(
  entries: Entry[],
  walletNames: Map<string, string>,
  active: boolean,
) {
  // The history opens on this month, as in Figma.
  const [filters, setFilters] = useState<HistoryFilter>(() =>
    noFilter(day().slice(0, 7)),
  );
  const [query, search] = useState('');
  /** Only these entries, when opened from a report or from Home. */
  const [scope, setScope] = useState<string[]>();
  /** The chosen day while the history is shown as a calendar. */
  const [calendarDay, setCalendarDay] = useState<string>();
  // Typing stays smooth: the list may lag a moment behind the search box.
  const typed = useDeferredValue(query);
  const visible = useMemo(() => {
    if (!active) return [];
    const list = filterHistoryEntries(entries, walletNames, {
      scope,
      kind: filters.kind === 'all' ? undefined : filters.kind,
      month: filters.month || undefined,
      query: typed,
    }).filter(e => !filters.category || e.category === filters.category);
    const { sort } = filters;
    // Already newest first.
    if (sort === 'newest') return list;
    return list.sort((a, b) =>
      sort === 'highest'
        ? b.amount - a.amount
        : sort === 'lowest'
        ? a.amount - b.amount
        : a.date < b.date
        ? -1
        : a.date > b.date
        ? 1
        : 0,
    );
  }, [active, entries, walletNames, scope, typed, filters]);
  return {
    filters,
    setFilters,
    query,
    search,
    scope,
    calendarDay,
    setCalendarDay,
    visible,
    showAll: () => setScope(undefined),
    /** Starts over, on one month or on the given entries only. */
    reset: (month?: string, list?: Entry[]) => {
      setScope(list?.map(e => e.id));
      search('');
      setFilters(noFilter(month));
    },
  };
}
