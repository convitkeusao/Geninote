import React from 'react';
import { Empty } from '../../components/ui/Empty';
import type { Entry } from '../../domain/domain';
import { History, HistoryCalendar, HistoryGroup } from '../../features/entries';
import type { AppModel } from '../hooks/useAppModel';

/** All entries, as a list or, on the tab only, as a calendar. */
export function HistoryPage({ app }: { app: AppModel }) {
  const { today, screen, derived, history, walletName, openEntry } = app;
  const { filters, calendarDay, setCalendarDay } = history;
  const report = () => app.go('Báo cáo');
  if (calendarDay && !screen && derived.entries.length)
    return (
      <HistoryCalendar
        entries={derived.entries}
        date={calendarDay}
        setDate={setCalendarDay}
        today={today}
        list={() => setCalendarDay(undefined)}
        report={report}
        // On the chosen day, but never ahead of today.
        add={() =>
          app.add(false, '', calendarDay < today ? calendarDay : today)
        }
        walletName={walletName}
        open={openEntry}
      />
    );
  return (
    <History
      back={screen ? app.back : undefined}
      calendar={screen ? undefined : () => setCalendarDay(today)}
      report={report}
      add={() => app.add()}
      query={history.query}
      search={history.search}
      listen={() =>
        void app.listen(history.search, 'Bạn vẫn có thể gõ từ cần tìm.')
      }
      filter={filters}
      setFilter={history.setFilters}
      months={derived.months}
      empty={!derived.entries.length}
      partial={!!history.scope}
      showAll={history.showAll}
    >
      <HistoryRows
        app={app}
        byDate={filters.sort === 'newest' || filters.sort === 'oldest'}
      />
    </History>
  );
}

function HistoryRows({ app, byDate }: { app: AppModel; byDate: boolean }) {
  const { paging } = app;
  const list = app.history.visible;
  if (!list.length) return <Empty title="Không có giao dịch" />;
  let end = Math.min(paging.shown, list.length);
  // Never cut a day in half, so its total is always the whole day.
  while (byDate && end < list.length && list[end].date === list[end - 1].date)
    end++;
  if (end < list.length) paging.hasMore.current = true;
  const groups = new Map<string, Entry[]>();
  for (const e of list.slice(0, end)) {
    const k = byDate ? e.date : '';
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(e);
  }
  return Array.from(groups, ([stamp, items]) => (
    <HistoryGroup
      key={stamp}
      date={stamp || undefined}
      today={app.today}
      entries={items}
      walletName={app.walletName}
      open={app.openEntry}
    />
  ));
}
