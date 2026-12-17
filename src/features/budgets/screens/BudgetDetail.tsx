import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { Lightbulb, PenLine, Trash } from '../../../components/icons/icons';
import {
  Budget,
  Data,
  Entry,
  labels,
  money,
  monthName,
  shortDate,
  spent,
} from '../../../domain/domain';
import { GroupTitle } from '../../../components/ui/GroupTitle';
import { HistoryRow } from '../../../components/ui/HistoryRow';
import { categoryIcons } from '../../../components/ui/categoryIcons';
import { LeadingIcon } from '../../../components/ui/LeadingIcon';
import { PageHeader } from '../../../components/ui/PageHeader';
import { ProgressLinear } from '../../../components/ui/ProgressLinear';
import { useAppTheme } from '../../../theme';
import { daysAfter, used } from '../utils/budgetDays';

const cardTone = (ratio: number) =>
  ratio >= 1 ? 'over' : ratio >= 0.8 ? 'near' : 'normal';

/** 20 · Chi tiết ngân sách */
export function BudgetDetail({
  data,
  budget,
  today,
  back,
  edit,
  remove,
  openEntry,
}: {
  data: Data;
  budget: Budget;
  today: string;
  back: () => void;
  edit: () => void;
  remove: () => void;
  openEntry: (entry: Entry) => void;
}) {
  const { colors } = useAppTheme();
  const { category, limit, month } = budget;
  const spending = spent(data, budget);
  const left = limit - spending;
  const ratio = spending / limit;
  const tone = cardTone(ratio);
  const [ink, tipBack, tipInk] = {
    normal: [
      colors.primary,
      colors.secondaryContainer,
      colors.onSecondaryContainer,
    ],
    near: [colors.warning, colors.warningContainer, colors.onWarningContainer],
    over: [colors.error, colors.errorContainer, colors.onErrorContainer],
  }[tone];
  const days = daysAfter(today);
  // Whole thousands, rounded down so that following it never goes over.
  const daily =
    Math.floor(left / (days || 1) / 1000) * 1000 ||
    Math.floor(left / (days || 1));
  const entries = data.entries
    .filter(
      e =>
        e.kind === 'expense' &&
        e.category === category &&
        e.date.startsWith(month),
    )
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <View>
      <PageHeader
        title={labels[category]}
        back={back}
        actions={[
          { icon: PenLine, label: 'Sửa ngân sách', onPress: edit },
          { icon: Trash, label: 'Xóa ngân sách', onPress: remove },
        ]}
      />
      <View style={s.content}>
        <View
          style={[s.summary, { backgroundColor: colors.surfaceContainerHigh }]}
        >
          <View style={s.line}>
            <LeadingIcon icon={categoryIcons[category]} />
            <Text variant="bodyMedium" style={s.grow}>
              {(left < 0 ? 'Vượt hạn mức' : 'Còn lại') +
                ' · ' +
                monthName(month, today)}
            </Text>
            <Text variant="titleMedium" style={{ color: ink }}>
              {Math.floor(ratio * 100) + '%'}
            </Text>
          </View>
          <Text variant="headlineLarge" numberOfLines={1} adjustsFontSizeToFit>
            {money(Math.abs(left))}
          </Text>
          <ProgressLinear value={ratio} />
          <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
            {'Đã chi ' + used(spending, limit)}
          </Text>
        </View>
        {month === today.slice(0, 7) && (
          <View style={[s.tip, { backgroundColor: tipBack }]}>
            <Lightbulb size={22} color={tipInk} />
            <Text variant="bodyMedium" style={[s.grow, { color: tipInk }]}>
              {(days ? 'Còn ' + days + ' ngày' : 'Ngày cuối tháng') +
                (left > 0
                  ? ', nên chi ≤ ' + money(daily) + (days ? '/ngày' : '')
                  : ', nên hạn chế chi thêm')}
            </Text>
          </View>
        )}
        <GroupTitle title="Khoản chi trong tháng" />
        <View style={[s.list, { backgroundColor: colors.surfaceContainerLow }]}>
          {!entries.length && (
            <Text
              variant="bodyMedium"
              style={[s.none, { color: colors.onSurfaceVariant }]}
            >
              Chưa có khoản chi nào
            </Text>
          )}
          {entries.map(e => (
            <HistoryRow
              key={e.id}
              title={e.note.trim() || labels[category]}
              date={
                shortDate(e.date, today) +
                ' · ' +
                (data.wallets.find(w => w.id === e.wallet)?.name ?? '')
              }
              amount={'−' + money(e.amount)}
              onPress={() => openEntry(e)}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  content: { gap: 16, paddingTop: 4, paddingHorizontal: 16 },
  summary: { gap: 6, borderRadius: 16, padding: 16 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  none: { padding: 16, textAlign: 'center' },
  list: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
});
