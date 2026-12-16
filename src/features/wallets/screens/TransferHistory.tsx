import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { ArrowRight, SyncAlt } from '../../../components/icons/icons';
import {
  Data,
  Entry,
  dayTitle,
  money,
  monthTitle,
} from '../../../domain/domain';
import { choose } from '../../../components/overlays/Overlays';
import { FilterChip } from '../../../components/ui/FilterChip';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Empty } from '../../../components/ui/Empty';
import { useAppTheme } from '../../../theme';

export type TransferFilter = { month: string; wallet: string };

/** 15 · Lịch sử chuyển tiền */
export function TransferHistory({
  d,
  today,
  back,
  filter,
  setFilter,
  open,
}: {
  d: Data;
  today: string;
  back: () => void;
  filter: TransferFilter;
  setFilter: (filter: TransferFilter) => void;
  /** Gets the id both halves of a transfer share. */
  open: (id: string) => void;
}) {
  const { colors } = useAppTheme();
  const muted = { color: colors.onSurfaceVariant };
  const { month, wallet } = filter;
  const names = new Map(d.wallets.map(w => [w.id, w.name]));
  const arrivals = new Map(d.entries.map(e => [e.id, e.wallet]));
  const all = d.entries
    .filter(e => e.kind === 'deposit' && e.id.endsWith('-out'))
    .map(e => ({ e, to: arrivals.get(e.id.slice(0, -4) + '-in') || '' }))
    .reverse()
    .sort((a, b) => b.e.date.localeCompare(a.e.date));
  const months = Array.from(
    new Set([today.slice(0, 7), ...all.map(x => x.e.date.slice(0, 7))]),
  );
  const days = new Map<string, { e: Entry; to: string }[]>();
  for (const x of all)
    if (
      x.e.date.startsWith(month) &&
      (!wallet || x.e.wallet === wallet || x.to === wallet)
    )
      days.set(x.e.date, [...(days.get(x.e.date) || []), x]);
  return (
    <View style={s.history}>
      <PageHeader title="Lịch sử chuyển tiền" back={back} />
      <View style={s.chips}>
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
              set: value => setFilter({ ...filter, month: value }),
            })
          }
        />
        <FilterChip
          label={names.get(wallet) || 'Ví'}
          selected={!!wallet}
          onPress={() =>
            choose({
              title: 'Chọn ví',
              items: [
                { value: '', title: 'Tất cả ví' },
                ...d.wallets.map(w => ({ value: w.id, title: w.name })),
              ],
              value: wallet,
              set: value => setFilter({ ...filter, wallet: value }),
            })
          }
        />
      </View>
      {!days.size && (
        <Empty
          title={
            all.length ? 'Không có lần chuyển nào' : 'Chưa chuyển tiền lần nào'
          }
          hint={
            all.length
              ? 'Thử chọn tháng hoặc ví khác.'
              : 'Các lần chuyển giữa hai ví sẽ hiện ở đây.'
          }
        />
      )}
      {Array.from(days, ([date, items]) => (
        <View key={date} style={s.dayBlock}>
          <Text variant="titleSmall" style={[s.day, muted]}>
            {dayTitle(date, today)}
          </Text>
          {items.map(({ e, to }) => {
            const note = e.note.replace(/^Chuyển tiền · /, '').trim();
            const from = names.get(e.wallet) || '';
            const target = names.get(to) || '';
            return (
              <TouchableRipple
                key={e.id}
                onPress={() => open(e.id.slice(0, -4))}
                accessibilityLabel={
                  'Từ ' + from + ' đến ' + target + ', ' + money(e.amount)
                }
              >
                <View style={s.move}>
                  <View
                    style={[
                      s.circle,
                      s.moveIcon,
                      { backgroundColor: colors.surfaceContainerHighest },
                    ]}
                  >
                    <SyncAlt size={20} color={colors.onSurfaceVariant} />
                  </View>
                  <View style={s.grow}>
                    <View style={s.path}>
                      <Text variant="bodyLarge" numberOfLines={1} style={s.fit}>
                        {from}
                      </Text>
                      <ArrowRight size={16} color={colors.onSurfaceVariant} />
                      <Text variant="bodyLarge" numberOfLines={1} style={s.fit}>
                        {target}
                      </Text>
                    </View>
                    {!!note && (
                      <Text variant="bodySmall" numberOfLines={1} style={muted}>
                        {note}
                      </Text>
                    )}
                  </View>
                  <Text variant="labelLarge">{money(e.amount)}</Text>
                </View>
              </TouchableRipple>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  fit: { flexShrink: 1 },
  circle: { alignItems: 'center', justifyContent: 'center' },
  history: { gap: 8, flexGrow: 1 },
  chips: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  dayBlock: { gap: 8 },
  day: { paddingTop: 8, paddingBottom: 4, paddingHorizontal: 24 },
  move: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  moveIcon: { width: 40, height: 40, borderRadius: 20 },
  path: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
