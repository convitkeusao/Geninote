import React, { useEffect, useMemo, useState } from 'react';
import { AppState, Image, StyleSheet, View } from 'react-native';
import {
  Badge,
  Button,
  IconButton,
  Text,
  TouchableRipple,
} from 'react-native-paper';
import {
  Bell,
  MoneyOff,
  RequestQuote,
  UserRound,
} from '../../../components/icons/icons';
import {
  type DebtPerson,
  Entry,
  greeting,
  money,
  pretty,
  sum,
} from '../../../domain/domain';
import { Bold } from '../../../components/ui/Bold';
import { DebtPersonRow } from '../../../components/ui/DebtPersonRow';
import { LetterAvatar } from '../../../components/ui/LetterAvatar';
import { MonthCard } from '../components/MonthCard';
import { SectionHeader } from '../components/SectionHeader';
import { SummaryCard } from '../components/SummaryCard';
import { WindShape } from '../../../components/ui/WindShape';
import { componentSize, useAppTheme } from '../../../theme';

const weekdays = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];

type Props = {
  name?: string;
  cover?: string;
  top: number;
  notify: () => void;
  hasAlerts: boolean;
  profile: () => void;
  history: (list?: Entry[]) => void;
  available: number;
  wallets: () => void;
  people: DebtPerson[];
  debts: () => void;
  openDebt: (id: string) => void;
  today: string;
  entries: Entry[];
};

export default function Home(p: Props) {
  const { colors } = useAppTheme();
  const { today, entries } = p;
  // Left open overnight, the app comes back to another part of the day.
  const [hello, setHello] = useState(() => greeting());
  useEffect(() => {
    const sub = AppState.addEventListener('change', () => setHello(greeting()));
    return () => sub.remove();
  }, []);
  const month = useMemo(
    () => entries.filter(e => e.date.startsWith(today.slice(0, 7))),
    [entries, today],
  );
  const income = month.filter(e => e.kind === 'income');
  const expense = month.filter(e => e.kind === 'expense');
  const owed = p.people.filter(x => x.kind === 'debt');
  const lent = p.people.filter(x => x.kind === 'lent');
  // Nearest due date first; people without one go last. Two fill the card.
  const nearest = [...p.people]
    .sort((a, b) => (a.due ?? '9999').localeCompare(b.due ?? '9999'))
    .slice(0, 2);
  const noDebts = !p.people.length;
  const total = (list: DebtPerson[]) => list.reduce((n, x) => n + x.amount, 0);

  return (
    <View style={[s.page, { paddingTop: p.top + 8 }]}>
      <View style={s.header}>
        <View style={s.grow}>
          <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
            {hello + ','}
          </Text>
          <Bold variant="titleLargeBold" numberOfLines={1}>
            {weekdays[new Date(today + 'T12:00:00').getDay()] +
              ', ' +
              pretty(today)}
          </Bold>
        </View>
        <View>
          <IconButton
            icon={Bell}
            iconColor={colors.onSurfaceVariant}
            accessibilityLabel="Thông báo"
            onPress={p.notify}
          />
          <Badge visible={p.hasAlerts} size={6} style={s.alert} />
        </View>
        <TouchableRipple
          borderless
          onPress={p.profile}
          accessibilityLabel="Cá nhân"
          style={s.avatar}
        >
          {p.cover ? (
            <Image source={{ uri: p.cover }} style={s.avatar} />
          ) : p.name?.trim() ? (
            <LetterAvatar name={p.name} />
          ) : (
            <View
              style={[s.avatar, { backgroundColor: colors.secondaryContainer }]}
            >
              <UserRound size={20} color={colors.onSecondaryContainer} />
            </View>
          )}
        </TouchableRipple>
      </View>

      <View style={s.block}>
        <View
          style={[s.balance, { backgroundColor: colors.surfaceContainerHigh }]}
        >
          <Text variant="bodyMedium">Tổng số dư</Text>
          <Text variant="headlineLarge" numberOfLines={1} adjustsFontSizeToFit>
            {money(p.available)}
          </Text>
          <View style={s.actions}>
            <Button mode="text" onPress={p.wallets} children="Xem ví" />
          </View>
        </View>
        <MonthCard
          month={Number(today.slice(5, 7))}
          income={sum(income)}
          expense={sum(expense)}
          openIncome={() => p.history(income)}
          openExpense={() => p.history(expense)}
        />
      </View>

      <>
        <SectionHeader
          title="Sổ nợ"
          action={noDebts ? undefined : 'Xem tất cả'}
          onPress={p.debts}
        />
        <View style={s.block}>
          <View style={s.pair}>
            <SummaryCard
              icon={MoneyOff}
              label="Mình nợ"
              amount={money(total(owed))}
              onPress={p.debts}
            />
            <SummaryCard
              icon={RequestQuote}
              label="Họ nợ mình"
              amount={money(total(lent))}
              onPress={p.debts}
            />
          </View>
          <View
            style={[s.people, { backgroundColor: colors.surfaceContainerLow }]}
          >
            {noDebts && (
              <View style={s.none}>
                <WindShape size={72} />
                <Text variant="titleSmall">Chưa có khoản nợ nào</Text>
              </View>
            )}
            {nearest.map(x => (
              <DebtPersonRow
                key={x.id}
                person={x}
                today={today}
                onPress={() => p.openDebt(x.id)}
              />
            ))}
          </View>
        </View>
      </>
    </View>
  );
}

// Spacing and corners from the Figma frame "01 · Trang chủ".
const s = StyleSheet.create({
  page: { flexGrow: 1, paddingBottom: 90 },
  grow: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 8,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  alert: { position: 'absolute', top: 12, right: 12 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  block: { gap: 8, paddingHorizontal: 16 },
  none: { alignItems: 'center', gap: 8 },
  balance: {
    minHeight: componentSize.card,
    gap: 4,
    borderRadius: 16,
    paddingTop: 16,
    paddingLeft: 16,
    paddingRight: 8,
    paddingBottom: 8,
  },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  pair: { flexDirection: 'row', gap: 8 },
  people: {
    minHeight: componentSize.card,
    justifyContent: 'center',
    borderRadius: 16,
    overflow: 'hidden',
  },
});
