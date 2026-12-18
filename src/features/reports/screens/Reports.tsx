/** Figma 22 · Báo cáo, and 22b before anything is written down. */
import React, { useMemo, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { Button, IconButton, Text, TouchableRipple } from 'react-native-paper';
import {
  ChevronLeft,
  ChevronRight,
  Share2,
  TrendingDown,
  TrendingUp,
} from '../../../components/icons/icons';
import { Entry, labels, money } from '../../../domain/domain';
import {
  compare,
  percentage,
  period,
  reportData,
  shiftPeriod,
} from '../utils/reportData';
import { notify, pick, pickMonth } from '../../../components/overlays/Overlays';
import { EmptyState } from '../../../components/ui/EmptyState';
import { FilterChip } from '../../../components/ui/FilterChip';
import { LeadingIcon } from '../../../components/ui/LeadingIcon';
import { PageHeader } from '../../../components/ui/PageHeader';
import { GroupTitle } from '../../../components/ui/GroupTitle';
import { Pill } from '../../../components/ui/Pill';
import { categoryIcons } from '../../../components/ui/categoryIcons';
import { useAppTheme } from '../../../theme';
import { Chart } from '../components/Chart';

const modes: ['0' | '1' | '2', string][] = [
  ['0', 'Ngày'],
  ['1', 'Tuần'],
  ['2', 'Tháng'],
];

export function Reports({
  entries,
  today,
  back,
  history,
  add,
}: {
  entries: Entry[];
  today: string;
  back: () => void;
  history: (list: Entry[]) => void;
  add: () => void;
}) {
  const { colors } = useAppTheme();
  const muted = { color: colors.onSurfaceVariant };
  const [mode, setMode] = useState(2);
  const [date, setDate] = useState(today);
  const [kind, setKind] = useState<'income' | 'expense'>('expense');
  const report = useMemo(
    () => reportData(entries, date, mode, kind),
    [entries, date, mode, kind],
  );
  const past = useMemo(
    () => compare(entries, date, mode, kind, today),
    [entries, date, mode, kind, today],
  );
  const { to, title, income, expense, net, total, slices } = report;
  const isIncome = kind === 'income';
  if (!entries.length)
    return (
      <View style={s.page}>
        <PageHeader title="Báo cáo" back={back} />
        <EmptyState
          title="Chưa có báo cáo"
          hint="Ghi vài khoản thu chi, biểu đồ sẽ hiện ở đây."
        />
        <View style={s.footer}>
          <Button
            mode="contained"
            onPress={add}
            contentStyle={s.big}
            labelStyle={s.label}
            children="Ghi giao dịch"
          />
        </View>
      </View>
    );
  const share = () =>
    Share.share({
      message: [
        title,
        'Thu nhập ' + money(income),
        'Chi tiêu ' + money(expense),
        'Chênh lệch ' + money(net),
        ...(slices.length
          ? [isIncome ? 'Thu theo danh mục' : 'Chi theo danh mục']
          : []),
        ...slices.map(
          x =>
            labels[x.category] +
            ' · ' +
            money(x.amount) +
            ' (' +
            percentage(x.share) +
            ')',
        ),
      ].join('\n'),
    }).catch(() => notify('Không thể chia sẻ báo cáo'));
  const move = (by: number) => {
    const next = shiftPeriod(date, mode, by, today);
    // Back in the current period, "Ngày" should open on today again.
    setDate(period(next, mode).to >= today ? today : next);
  };
  const change = total - past.total;
  // Spending less and earning more are both good news.
  const good = change > 0 === isIncome;
  return (
    <View>
      <PageHeader
        title="Báo cáo"
        back={back}
        actions={[{ icon: Share2, label: 'Chia sẻ báo cáo', onPress: share }]}
      />
      <View style={s.content}>
        <Pill
          items={modes}
          value={modes[mode][0]}
          set={next => setMode(Number(next))}
        />
        <View style={s.line}>
          <IconButton
            icon={ChevronLeft}
            size={24}
            style={s.arrow}
            iconColor={colors.onSurface}
            accessibilityLabel="Kỳ trước"
            onPress={() => move(-1)}
          />
          <TouchableRipple
            borderless
            style={s.period}
            accessibilityRole="button"
            accessibilityLabel={'Chọn kỳ, ' + title}
            onPress={() => (mode === 2 ? pickMonth : pick)(date, setDate)}
          >
            <Text variant="titleMedium">{title}</Text>
          </TouchableRipple>
          <IconButton
            icon={ChevronRight}
            size={24}
            style={s.arrow}
            iconColor={colors.onSurface}
            accessibilityLabel="Kỳ sau"
            disabled={to >= today}
            onPress={() => move(1)}
          />
        </View>
        <View style={[s.card, { backgroundColor: colors.surfaceContainerLow }]}>
          <View style={s.chips}>
            <FilterChip
              label="Chi tiêu"
              trailing={null}
              selected={!isIncome}
              onPress={() => setKind('expense')}
            />
            <FilterChip
              label="Thu nhập"
              trailing={null}
              selected={isIncome}
              onPress={() => setKind('income')}
            />
          </View>
          <View style={s.total}>
            <Text variant="bodyMedium" style={muted}>
              {isIncome ? 'Đã thu' : 'Đã chi'}
            </Text>
            <Text
              variant="headlineLarge"
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {money(total)}
            </Text>
            <View style={s.change}>
              {!!past.total &&
                !!change &&
                React.createElement(change > 0 ? TrendingUp : TrendingDown, {
                  size: 18,
                  color: good ? colors.primary : colors.onSurfaceVariant,
                })}
              <Text variant="bodySmall" style={[s.grow, muted]}>
                {!past.total
                  ? 'Chưa có số liệu ' + past.name + ' để so sánh'
                  : !change
                  ? 'Bằng ' + past.name
                  : (change > 0 ? 'Nhiều hơn ' : 'Ít hơn ') +
                    past.name +
                    ': ' +
                    money(Math.abs(change)) +
                    ' (' +
                    (change > 0 ? '+' : '−') +
                    percentage(Math.abs(change) / past.total) +
                    ')'}
              </Text>
            </View>
          </View>
          <Chart
            entries={entries}
            kind={kind}
            date={date}
            mode={mode}
            today={today}
            setDate={setDate}
          />
        </View>
        <View style={s.second}>
          <GroupTitle title="Theo danh mục" />
        </View>
        <View style={[s.list, { backgroundColor: colors.surfaceContainerLow }]}>
          {!slices.length && (
            <Text variant="bodyMedium" style={[s.none, muted]}>
              {isIncome ? 'Chưa có khoản thu nào' : 'Chưa có khoản chi nào'}
            </Text>
          )}
          {slices.map(x => {
            const name = labels[x.category];
            const part = percentage(x.share);
            return (
              <TouchableRipple
                key={x.category}
                onPress={() => history(x.items)}
                accessibilityLabel={[name, money(x.amount), part].join(', ')}
              >
                <View style={s.category}>
                  <LeadingIcon icon={categoryIcons[x.category]} />
                  <View style={[s.grow, s.categoryBody]}>
                    <View style={s.line}>
                      <Text
                        variant="bodyLarge"
                        numberOfLines={1}
                        style={s.grow}
                      >
                        {name}
                      </Text>
                      <Text variant="labelLarge">{money(x.amount)}</Text>
                    </View>
                    <View style={[s.line, s.share]}>
                      <View
                        style={[
                          s.track,
                          { backgroundColor: colors.secondaryContainer },
                        ]}
                      >
                        <View
                          style={[
                            s.bar,
                            {
                              flex: x.share,
                              backgroundColor: colors.primary,
                            },
                          ]}
                        />
                        <View style={{ flex: 1 - x.share }} />
                      </View>
                      <Text variant="labelMedium" style={[s.percent, muted]}>
                        {part}
                      </Text>
                    </View>
                  </View>
                </View>
              </TouchableRipple>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flexGrow: 1 },
  grow: { flex: 1 },
  content: { gap: 12, paddingTop: 4, paddingHorizontal: 16 },
  line: { flexDirection: 'row', alignItems: 'center' },
  arrow: { width: 48, height: 48, margin: 0 },
  period: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: { gap: 12, borderRadius: 16, padding: 16 },
  chips: { flexDirection: 'row', gap: 8 },
  total: { gap: 2 },
  // As high with the arrow as without it.
  change: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 18 },
  second: { paddingTop: 4 },
  list: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
  none: { padding: 16, textAlign: 'center' },
  category: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  categoryBody: { gap: 6 },
  share: { gap: 10 },
  track: {
    flex: 1,
    flexDirection: 'row',
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  bar: { borderRadius: 3 },
  percent: { width: 44, textAlign: 'right' },
  // The page already leaves 24dp under its content.
  footer: { paddingHorizontal: 24, marginBottom: -16 },
  big: { height: 56 },
  label: { fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
});
