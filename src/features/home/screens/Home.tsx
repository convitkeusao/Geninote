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
  Total,
  Text,
  Press,
} from '../../../components';
import { Donut, MoneyOff, RequestQuote } from '../../../components/icons/icons';
import { Entry, monthName, sum } from '../../../domain/domain';
import { Month } from '../components/Month';
import type { Reminder } from '../utils/reminders';
import { useWindowClass } from '../../../hooks/useWindowClass';
import { useAppTheme } from '../../../theme';

// One look for each kind of reminder.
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
  /** What a newcomer can do first. */
  steps: (Mark & { title: string; on: () => void })[];
  remind: (reminder: Reminder) => void;
  today: string;
  entries: Entry[];
};

export default function Home(p: Props) {
  const { today, entries } = p;
  const { colors } = useAppTheme();
  // Two columns beside the drawer.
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
        <Press
          hitSlop={4}
          onPress={p.profile}
          accessibilityRole="button"
          accessibilityLabel="Hồ sơ"
          style={s.avatar}
        >
          <Avatar name={p.name} size={40} />
        </Press>
      </Header>
      <PageScroll>
        <View style={wide && s.columns}>
          <View style={wide && s.column}>
            <Total logo label="Tổng số dư" amount={p.available}>
              <Button
                kind="soft"
                title="Tài khoản"
                onPress={p.wallets}
                style={s.accounts}
              />
            </Total>
            <Month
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
            {/* The rest of the page is never empty. */}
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
