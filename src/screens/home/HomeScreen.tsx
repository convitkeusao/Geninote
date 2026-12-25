import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Avatar,
  Button,
  Card,
  Header,
  Heading,
  ItemList,
  type Mark,
  PageScroll,
  TotalAmount,
  Text,
  PressableBase,
} from '../../components/common';
import {
  Donut,
  MoneyOff,
  RequestQuote,
} from '../../components/common/icons/icons';
import { Entry, monthName, sum } from '../../utils';
import { MonthSummary } from '../../components/home/MonthSummary';
import type { Reminder } from '../../utils/reminders';
import { useWindowClass } from '../../hooks/useWindowClass';
import { useAppTheme } from '../../theme';

const looks = {
  debt: { icon: MoneyOff },
  lent: { icon: RequestQuote },
  budget: { icon: Donut },
};

type Props = {
  name?: string;
  menu: () => void;
  profile: () => void;
  history: (list: Entry[], title: string) => void;
  available: number;
  wallets: () => void;
  reminders: Reminder[];
  steps: (Mark & { title: string; on: () => void })[];
  remind: (reminder: Reminder) => void;
  today: string;
  entries: Entry[];
};

export default function HomeScreen(p: Props) {
  const { today, entries } = p;
  const { colors } = useAppTheme();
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
        <View style={wide && s.columns}>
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
          </View>
          <View style={wide && s.column}>
            {p.reminders.length ? (
              <>
                <Heading title="Lời nhắc" />
                <ItemList
                  items={p.reminders.map(x => ({
                    id: x.id,
                    look: looks[x.kind],
                    title: x.title,
                    detail: x.detail,
                    late: x.late,
                    onPress: () => p.remind(x),
                  }))}
                />
              </>
            ) : entries.length ? (
              <>
                <Heading title="Lời nhắc" />
                <Card>
                  <Text variant="bodyLarge" style={{ color: colors.onSplash }}>
                    Bạn đang làm rất tốt
                  </Text>
                </Card>
              </>
            ) : (
              <>
                <Heading title="Bắt đầu" />
                <ItemList
                  items={p.steps.map(({ title, on, ...look }) => ({
                    id: title,
                    look,
                    title,
                    onPress: on,
                  }))}
                />
              </>
            )}
          </View>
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
