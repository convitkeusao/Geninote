import React from 'react';
import { EmptyState } from '../components/common';
import type { HistoryEntry } from '../utils/financeData';
import TransactionListScreen from '../screens/transactions/TransactionListScreen';
import { TransactionDayGroup } from '../components/transactions/TransactionDayGroup';
import type { AppModel } from '../hooks/useAppModel';

export function TransactionListPage({ app }: { app: AppModel }) {
  const { derived, history } = app;
  return (
    <TransactionListScreen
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
      empty={!derived.history.length}
      part={history.part}
      showAll={history.showAll}
    >
      <HistoryRows app={app} />
    </TransactionListScreen>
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
  while (end < list.length && list[end].date === list[end - 1].date) end++;
  if (end < list.length) paging.hasMore.current = true;
  const groups = new Map<string, HistoryEntry[]>();
  for (const e of list.slice(0, end)) {
    if (!groups.has(e.date)) groups.set(e.date, []);
    groups.get(e.date)!.push(e);
  }
  return Array.from(groups, ([date, items]) => (
    <TransactionDayGroup
      key={date}
      date={date}
      today={app.today}
      entries={items}
      open={app.openRecord}
    />
  ));
}
