/** Figma "02 · Giao dịch": title, search, filters and the days below. */
import React from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';
import {
  CalendarDays,
  ChartColumn,
  MagnifyingGlassIcon,
  Mic,
  Plus,
  ReceiptText,
  SwapVert,
  X,
} from '../../../components/icons/icons';
import {
  Entry,
  dayName,
  dayTitle,
  expense,
  income,
  labels,
  money,
  monthTitle,
  plus,
} from '../../../domain/domain';
import { choose } from '../../../components/overlays/Overlays';
import { categoryIcons } from '../../../components/ui/categoryIcons';
import { EmptyState } from '../../../components/ui/EmptyState';
import { FilterChip } from '../../../components/ui/FilterChip';
import { PageHeader } from '../../../components/ui/PageHeader';
import { TransactionItem } from '../components/TransactionItem';
import { useAppTheme } from '../../../theme';

export type HistoryFilter = {
  kind: 'all' | 'income' | 'expense';
  sort: 'newest' | 'oldest' | 'highest' | 'lowest';
  category: string;
  /** "2026-12", or empty for every month. */
  month: string;
};
export const noFilter = (month = ''): HistoryFilter => ({
  kind: 'all',
  sort: 'newest',
  category: '',
  month,
});
const kinds = { all: 'Tất cả', income: 'Thu nhập', expense: 'Chi tiêu' };
const sorts = {
  newest: 'Mới nhất',
  oldest: 'Cũ nhất',
  highest: 'Số tiền cao nhất',
  lowest: 'Số tiền thấp nhất',
};
const repeats = {
  daily: 'Lặp hằng ngày',
  weekly: 'Lặp hằng tuần',
  monthly: 'Lặp hằng tháng',
  yearly: 'Lặp hằng năm',
};
const options = <K extends string>(names: Record<K, string>) =>
  (Object.keys(names) as K[]).map(value => ({ value, title: names[value] }));

export default function History({
  back,
  calendar,
  report,
  add,
  query,
  search,
  listen,
  filter,
  setFilter,
  months,
  empty,
  partial,
  showAll,
  children,
}: {
  back?: () => void;
  /** To the calendar; left out when only a part of the list is shown. */
  calendar?: () => void;
  report: () => void;
  add: () => void;
  query: string;
  search: (text: string) => void;
  /** Fills the search box by voice. */
  listen: () => void;
  filter: HistoryFilter;
  setFilter: (value: HistoryFilter) => void;
  /** Months that have entries, newest first. */
  months: string[];
  /** Nothing is written down yet, so there is nothing to search or sort. */
  empty: boolean;
  /** The list was opened from a report or a card and is only a part. */
  partial: boolean;
  showAll: () => void;
  children: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const { kind, sort, category, month } = filter;
  const change = (part: Partial<HistoryFilter>) =>
    setFilter({ ...filter, ...part });
  const categories = {
    ...(kind === 'income' ? {} : expense),
    ...(kind === 'expense' ? {} : income),
  };
  const plusAction = { icon: Plus, label: 'Ghi giao dịch', onPress: add };
  if (empty)
    return (
      <>
        <PageHeader title="Giao dịch" back={back} actions={[plusAction]} />
        <EmptyState
          alone
          title="Chưa có giao dịch"
          hint="Mọi khoản thu chi sẽ nằm ở đây."
        />
      </>
    );
  return (
    <>
      <PageHeader
        title="Giao dịch"
        back={back}
        actions={[
          ...(calendar
            ? [{ icon: CalendarDays, label: 'Dạng lịch', onPress: calendar }]
            : []),
          {
            icon: SwapVert,
            label: 'Sắp xếp, ' + sorts[sort],
            onPress: () =>
              choose({
                title: 'Sắp xếp',
                items: options(sorts),
                value: sort,
                set: value => change({ sort: value }),
              }),
          },
          { icon: ChartColumn, label: 'Báo cáo', onPress: report },
          plusAction,
        ]}
      />
      <View style={s.edge}>
        <View
          style={[s.search, { backgroundColor: colors.surfaceContainerHigh }]}
        >
          <MagnifyingGlassIcon size={24} color={colors.onSurfaceVariant} />
          <TextInput
            accessibilityLabel="Tìm giao dịch"
            value={query}
            onChangeText={search}
            maxLength={160}
            placeholder="Tìm giao dịch"
            placeholderTextColor={colors.onSurfaceVariant}
            selectionColor={colors.primary}
            cursorColor={colors.primary}
            style={[s.input, { color: colors.onSurface }]}
          />
          <IconButton
            icon={query ? X : Mic}
            size={24}
            style={s.action}
            iconColor={colors.onSurfaceVariant}
            accessibilityLabel={query ? 'Xóa từ khóa' : 'Tìm bằng giọng nói'}
            onPress={query ? () => search('') : listen}
          />
        </View>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={s.filters}
        contentContainerStyle={s.chips}
      >
        {partial && (
          <FilterChip
            label="Đang xem một phần"
            selected
            trailing={X}
            onPress={showAll}
          />
        )}
        <FilterChip
          label={month ? monthTitle(month) : 'Mọi tháng'}
          selected={!!month}
          onPress={() =>
            choose({
              title: 'Chọn tháng',
              items: [
                { value: '', title: 'Mọi tháng' },
                ...months.map(value => ({ value, title: monthTitle(value) })),
              ],
              value: month,
              set: value => change({ month: value }),
            })
          }
        />
        <FilterChip
          label={kind === 'all' ? 'Loại' : kinds[kind]}
          selected={kind !== 'all'}
          onPress={() =>
            choose({
              title: 'Loại giao dịch',
              items: options(kinds),
              value: kind,
              // A category belongs to one kind only.
              set: value => change({ kind: value, category: '' }),
            })
          }
        />
        <FilterChip
          label={category ? labels[category] : 'Danh mục'}
          selected={!!category}
          onPress={() =>
            choose({
              title: 'Chọn danh mục',
              items: [
                { value: '', title: 'Tất cả' },
                ...Object.entries(categories).map(([value, title]) => ({
                  value,
                  title,
                  cat: value,
                })),
              ],
              value: category,
              set: value => change({ category: value }),
            })
          }
        />
      </ScrollView>
      {children}
    </>
  );
}

type GroupProps = {
  date?: string;
  today: string;
  entries: Entry[];
  walletName: (entry: Entry) => string;
  /** Only the first one is kept, so it must not depend on anything but the entry. */
  open: (entry: Entry) => void;
};
/** One day with its net total, or a plain list when it is sorted by amount. */
function Group({ date, today, entries, walletName, open }: GroupProps) {
  const { colors } = useAppTheme();
  const color = { color: colors.onSurfaceVariant };
  const net = entries.reduce((n, e) => n + (plus(e) ? e.amount : -e.amount), 0);
  return (
    <View>
      {date && (
        <View style={s.day}>
          <Text variant="titleSmall" style={[s.grow, color]}>
            {dayTitle(date, today)}
          </Text>
          <Text variant="titleSmall" style={color}>
            {(net > 0 ? '+' : net < 0 ? '−' : '') + money(Math.abs(net))}
          </Text>
        </View>
      )}
      {entries.map(e => {
        const incoming = plus(e);
        const note = e.note.trim();
        return (
          <TransactionItem
            key={e.id}
            icon={categoryIcons[e.category] || ReceiptText}
            title={note || labels[e.category]}
            detail={[
              note && labels[e.category],
              e.repeat ? repeats[e.repeat] : walletName(e),
            ]
              .filter(Boolean)
              .join(' · ')}
            amount={(incoming ? '+' : '−') + money(e.amount)}
            income={incoming}
            time={date ? undefined : dayName(e.date, today)}
            onPress={() => open(e)}
          />
        );
      })}
    </View>
  );
}

/** Days already on screen are not drawn again when the list grows or a menu opens. */
export const HistoryGroup = React.memo(
  Group,
  (a, b) =>
    a.date === b.date &&
    a.today === b.today &&
    a.entries.length === b.entries.length &&
    a.entries.every(
      (e, n) => e === b.entries[n] && a.walletName(e) === b.walletName(e),
    ),
);

const s = StyleSheet.create({
  grow: { flex: 1 },
  edge: { paddingHorizontal: 16 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    height: 52,
    borderRadius: 26,
    paddingLeft: 16,
    // The 48dp button puts its icon 16dp from the edge.
    paddingRight: 4,
  },
  input: {
    flex: 1,
    padding: 0,
    fontSize: 16,
    letterSpacing: 0.5,
    fontFamily: 'sans-serif',
  },
  action: { width: 48, height: 48, margin: 0 },
  filters: { flexGrow: 0 },
  chips: { gap: 8, paddingHorizontal: 16 },
  day: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
    paddingHorizontal: 24,
  },
});
