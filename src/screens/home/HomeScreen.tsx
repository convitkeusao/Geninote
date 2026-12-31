import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Avatar,
  Button,
  Header,
  Heading,
  ItemList,
  type Mark,
  PageScroll,
  TotalAmount,
  PressableBase,
} from '../../components/common';
import { Entry, monthName, sum } from '../../utils';
import { DateCard } from '../../components/home/DateCard';
import { MonthSummary } from '../../components/home/MonthSummary';
import { useWindowClass } from '../../hooks/useWindowClass';

type Props = {
  name?: string;
  menu: () => void;
  profile: () => void;
  history: (list: Entry[], title: string) => void;
  available: number;
  wallets: () => void;
  steps: (Mark & { title: string; on: () => void })[];
  today: string;
  entries: Entry[];
};

export default function HomeScreen(p: Props) {
  const { today, entries } = p;
  const wide = useWindowClass() === 'expanded';
  const month = useMemo(
    () => entries.filter(e => e.date.startsWith(today.slice(0, 7))),
    [entries, today],
  );
  const income = month.filter(e => e.kind === 'income');
  const expense = month.filter(e => e.kind === 'expense');

  return (
    <>
      <Header title="Tổng quan" menu={p.menu}>
        <PressableBase
          hitSlop={4}
          onPress={p.profile}
          accessibilityRole="button"
          accessibilityLabel="Hồ sơ"
          style={s.avatar}
        >
          <Avatar name={p.name} size={40} />
        </PressableBase>
      </Header>
      <PageScroll>
        <View style={wide && !entries.length && s.columns}>
          <View style={wide && s.column}>
            <TotalAmount logo label="Tổng số dư" amount={p.available}>
              <Button
                kind="soft"
                title="Tài khoản"
                onPress={p.wallets}
                style={s.accounts}
              />
            </TotalAmount>
            <MonthSummary
              income={sum(income)}
              expense={sum(expense)}
              openIncome={() =>
                p.history(income, 'Thu · ' + monthName(today, today))
              }
              openExpense={() =>
                p.history(expense, 'Chi · ' + monthName(today, today))
              }
            />
            <DateCard today={today} />
          </View>
          {!entries.length && (
            <View style={wide && s.column}>
              <Heading title="Bắt đầu" />
              <ItemList
                items={p.steps.map(({ title, on, ...look }) => ({
                  id: title,
                  look,
                  title,
                  onPress: on,
                }))}
              />
            </View>
          )}
        </View>
      </PageScroll>
    </>
  );
}

const s = StyleSheet.create({
  avatar: { marginRight: 12, borderRadius: 20 },
  accounts: { alignSelf: 'flex-start', marginTop: 16 },
  columns: { flexDirection: 'row' },
  column: { flex: 1 },
});
