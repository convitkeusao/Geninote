import React from 'react';
import { EmptyState } from '../../components';
import type { Entry } from '../../domain/domain';
import { History, HistoryGroup } from '../../features/entries';
import type { AppModel } from '../hooks/useAppModel';

/** All entries by day, as a tab or opened from another page. */
export function HistoryPage({ app }: { app: AppModel }) {
  const { derived, history } = app;
  return (
    <History
      back={app.screen ? app.back : undefined}
      menu={() => app.setMenu(true)}
      searching={history.searching}
      setSearching={history.setSearching}
      query={history.query}
      search={history.search}
      filter={history.filters}
      setFilter={history.setFilters}
      months={derived.months}
      today={app.today}
      empty={!derived.entries.length}
      part={history.part}
      showAll={history.showAll}
    >
      <HistoryRows app={app} />
    </History>
  );
}

function HistoryRows({ app }: { app: AppModel }) {
  const { paging } = app;
  const list = app.history.visible;
  if (!list.length)
    return (
      <EmptyState title="Không có giao dịch" chips={!app.history.searching} />
    );
  let end = Math.min(paging.shown, list.length);
  // Never cut a day in half.
  while (end < list.length && list[end].date === list[end - 1].date) end++;
  if (end < list.length) paging.hasMore.current = true;
  const groups = new Map<string, Entry[]>();
  for (const e of list.slice(0, end)) {
    if (!groups.has(e.date)) groups.set(e.date, []);
    groups.get(e.date)!.push(e);
  }
  return Array.from(groups, ([date, items]) => (
    <HistoryGroup
      key={date}
      date={date}
      today={app.today}
      entries={items}
      open={app.openEntry}
    />
  ));
}
