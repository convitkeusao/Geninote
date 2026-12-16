/** Figma "02c · Giao dịch – dạng lịch": the month by day, then the chosen day. */
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import {
  CalendarDays,
  ChartColumn,
  List,
  Plus,
} from '../../../components/icons/icons';
import { Entry, fmt, money, monthTitle } from '../../../domain/domain';
import { pickMonth } from '../../../components/overlays/Overlays';
import { MonthBar } from '../../../components/ui/MonthBar';
import { PageHeader } from '../../../components/ui/PageHeader';
import { useAppTheme } from '../../../theme';
import { firstPick, monthDays, shiftMonth, weeksOf } from '../utils/monthDays';
import { HistoryGroup } from './History';

const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const signed = (n: number, text: string) =>
  (n > 0 ? '+' : n < 0 ? '−' : '') + text;

export function HistoryCalendar({
  entries,
  date,
  setDate,
  today,
  list,
  report,
  add,
  walletName,
  open,
}: {
  entries: Entry[];
  /** The chosen day; its month is the one on screen. */
  date: string;
  setDate: (date: string) => void;
  today: string;
  /** Back to the list. */
  list: () => void;
  report: () => void;
  add: () => void;
  walletName: (entry: Entry) => string;
  open: (entry: Entry) => void;
}) {
  const { colors } = useAppTheme();
  const month = date.slice(0, 7);
  const { income, expense, days } = useMemo(
    () => monthDays(entries, month),
    [entries, month],
  );
  const chosen = entries.filter(e => e.date === date);
  const show = (next: string) => setDate(firstPick(entries, next, today));
  // Red for money out, green for money in, as in the legend.
  const dots = [
    { kind: 'expense', label: 'Chi', color: colors.error },
    { kind: 'income', label: 'Thu', color: colors.primary },
  ] as const;
  const left = income - expense;
  const totals = [
    ['Thu', signed(income, fmt(income)), income ? colors.primary : undefined],
    ['Chi', signed(-expense, fmt(expense))],
    ['Chênh lệch', signed(left, fmt(Math.abs(left)))],
  ];
  return (
    <>
      <PageHeader
        title="Giao dịch"
        actions={[
          { icon: CalendarDays, label: 'Dạng lịch', on: true, onPress: list },
          { icon: List, label: 'Dạng danh sách', onPress: list },
          { icon: ChartColumn, label: 'Báo cáo', onPress: report },
          { icon: Plus, label: 'Ghi giao dịch', onPress: add },
        ]}
      />
      <View style={s.edge}>
        <MonthBar
          title={monthTitle(month)}
          pick={() => pickMonth(date, picked => show(picked.slice(0, 7)))}
          previous={() => show(shiftMonth(month, -1))}
          next={
            month < today.slice(0, 7)
              ? () => show(shiftMonth(month, 1))
              : undefined
          }
        />
      </View>
      <View style={[s.edge, s.totals]}>
        {totals.map(([label, value, color]) => (
          <View
            key={label}
            style={[s.total, { backgroundColor: colors.surfaceContainerHigh }]}
          >
            <Text
              variant="bodySmall"
              style={{ color: colors.onSurfaceVariant }}
            >
              {label}
            </Text>
            <Text
              variant="titleSmall"
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{ color: color ?? colors.onSurface }}
            >
              {value}
            </Text>
          </View>
        ))}
      </View>
      <View style={s.edge}>
        <View
          style={[s.calendar, { backgroundColor: colors.surfaceContainerLow }]}
        >
          <View style={s.week}>
            {weekdays.map(name => (
              <Text
                key={name}
                variant="labelMedium"
                style={[s.weekday, { color: colors.onSurfaceVariant }]}
              >
                {name}
              </Text>
            ))}
          </View>
          {weeksOf(month).map((week, row) => (
            <View key={row} style={s.week}>
              {week.map((x, i) => {
                if (!x) return <View key={i} style={s.day} />;
                const n = Number(x.slice(8));
                const total = days.get(x);
                const said = dots
                  .filter(({ kind }) => total?.[kind])
                  .map(
                    ({ kind, label }) =>
                      ', ' + label.toLowerCase() + ' ' + money(total![kind]),
                  )
                  .join('');
                const selected = x === date;
                return (
                  <TouchableRipple
                    key={i}
                    borderless
                    disabled={x > today && !total}
                    onPress={() => setDate(x)}
                    accessibilityLabel={'Ngày ' + n + said}
                    accessibilityState={{ selected }}
                    style={[
                      s.day,
                      selected && {
                        backgroundColor: colors.secondaryContainer,
                      },
                    ]}
                  >
                    <View style={s.dayBody}>
                      <Text
                        variant="bodyMedium"
                        maxFontSizeMultiplier={1}
                        style={[
                          (selected || x === today) && s.strong,
                          {
                            color: selected
                              ? colors.onSecondaryContainer
                              : x > today
                              ? colors.outline
                              : colors.onSurface,
                          },
                        ]}
                      >
                        {n}
                      </Text>
                      <View style={s.dots}>
                        {dots.map(
                          ({ kind, color }) =>
                            !!total?.[kind] && (
                              <View
                                key={kind}
                                style={[s.dot, { backgroundColor: color }]}
                              />
                            ),
                        )}
                      </View>
                    </View>
                  </TouchableRipple>
                );
              })}
            </View>
          ))}
          <View style={s.legend}>
            {dots.map(({ kind, label, color }) => (
              <View key={kind} style={s.legendItem}>
                <View style={[s.dot, { backgroundColor: color }]} />
                <Text
                  variant="labelSmall"
                  style={{ color: colors.onSurfaceVariant }}
                >
                  {label}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
      <HistoryGroup
        date={date}
        today={today}
        entries={chosen}
        walletName={walletName}
        open={open}
      />
      {!chosen.length && (
        <Text
          variant="bodyMedium"
          style={[s.none, { color: colors.onSurfaceVariant }]}
        >
          Không có giao dịch
        </Text>
      )}
    </>
  );
}

const s = StyleSheet.create({
  edge: { paddingHorizontal: 16 },
  totals: { flexDirection: 'row', gap: 8 },
  total: {
    flex: 1,
    gap: 2,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  calendar: {
    gap: 4,
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  week: { flexDirection: 'row', gap: 4 },
  weekday: { flex: 1, textAlign: 'center' },
  day: { flex: 1, height: 48, borderRadius: 24 },
  dayBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  strong: { fontFamily: 'sans-serif-medium', fontWeight: '500' },
  // Always there, so the numbers stay level.
  dots: { flexDirection: 'row', gap: 3, height: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    paddingTop: 8,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  none: { paddingHorizontal: 24 },
});
