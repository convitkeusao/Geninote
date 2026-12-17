/**
 * Figma "03 · Ngân sách": what is left this month, then each category.
 * Also 20 · Chi tiết, 21 · Thêm and 21b · Sửa ngân sách.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { ErrorMark, Plus, ReceiptText } from '../../../components/icons/icons';
import {
  Budget,
  Data,
  labels,
  money,
  monthTitle,
  spent,
} from '../../../domain/domain';
import { deriveBudgetSummary } from '../../../domain/finance';
import { shiftPeriod } from '../../reports';
import { choose, pickMonth } from '../../../components/overlays/Overlays';
import { categoryIcons } from '../../../components/ui/categoryIcons';
import { BudgetItem } from '../components/BudgetItem';
import { EmptyState } from '../../../components/ui/EmptyState';
import { MonthBar } from '../../../components/ui/MonthBar';
import { PageHeader } from '../../../components/ui/PageHeader';
import { ProgressLinear } from '../../../components/ui/ProgressLinear';
import { useAppTheme } from '../../../theme';
import { daysAfter, used } from '../utils/budgetDays';

export default function Budgets({
  d,
  date,
  setDate,
  today,
  back,
  add,
  edit,
  open,
}: {
  d: Data;
  /** Any day of the month on show. */
  date: string;
  setDate: (date: string) => void;
  today: string;
  back?: () => void;
  add: () => void;
  edit: (budget: Budget) => void;
  open: (budget: Budget) => void;
}) {
  const { colors } = useAppTheme();
  const month = date.slice(0, 7);
  const current = month === today.slice(0, 7);
  const { selected, max, total, percent } = deriveBudgetSummary(d, month);
  const over = selected.filter(b => spent(d, b) > b.limit);
  const overBy = over.reduce((n, b) => n + spent(d, b) - b.limit, 0);
  const daysLeft = daysAfter(today);
  const editOne = () =>
    selected.length === 1
      ? edit(selected[0])
      : choose({
          title: 'Sửa ngân sách nào?',
          items: selected.map(b => ({
            value: b.id,
            title: labels[b.category],
            detail: money(b.limit),
            cat: b.category,
          })),
          set: id => edit(selected.find(b => b.id === id)!),
        });
  return (
    <>
      <PageHeader
        title="Ngân sách"
        back={back}
        actions={[{ icon: Plus, label: 'Thêm ngân sách', onPress: add }]}
      />
      {/* Without a single budget there is no other month to look at. */}
      {d.budgets.length > 0 && (
        <View style={s.edge}>
          <MonthBar
            title={monthTitle(date)}
            pick={() => pickMonth(date, setDate)}
            previous={() => setDate(shiftPeriod(date, 2, -1))}
            next={
              month < today.slice(0, 7)
                ? () => setDate(shiftPeriod(date, 2, 1))
                : undefined
            }
          />
        </View>
      )}
      {!max ? (
        <EmptyState
          alone
          title="Chưa có ngân sách"
          hint="Đặt hạn mức để biết còn được chi bao nhiêu."
        />
      ) : (
        <>
          <View style={s.edge}>
            <View
              style={[s.left, { backgroundColor: colors.surfaceContainerHigh }]}
            >
              <Text variant="bodyMedium">
                {(total > max ? 'Vượt ngân sách' : 'Còn lại') +
                  (current ? ' tháng này' : '')}
              </Text>
              <Text
                variant="headlineLarge"
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {money(Math.abs(max - total))}
              </Text>
              <View style={s.progress}>
                <ProgressLinear value={percent} />
                <Text
                  variant="bodySmall"
                  style={{ color: colors.onSurfaceVariant }}
                >
                  {'Đã chi ' +
                    used(total, max) +
                    (current
                      ? daysLeft
                        ? ' · còn ' + daysLeft + ' ngày'
                        : ' · ngày cuối tháng'
                      : '')}
                </Text>
              </View>
              <View style={s.actions}>
                <Button
                  mode="text"
                  onPress={editOne}
                  children="Sửa ngân sách"
                />
              </View>
            </View>
          </View>
          {over.length > 0 && (
            <View style={s.edge}>
              <View
                style={[s.warning, { backgroundColor: colors.errorContainer }]}
              >
                <ErrorMark size={24} color={colors.onErrorContainer} />
                <Text
                  variant="titleSmall"
                  style={[s.grow, { color: colors.onErrorContainer }]}
                >
                  {over.map(b => labels[b.category]).join(', ') +
                    ' đã vượt ' +
                    money(overBy)}
                </Text>
              </View>
            </View>
          )}
          <Text variant="titleMedium" style={s.title}>
            Theo danh mục
          </Text>
          <View style={s.edge}>
            <View
              style={[s.list, { backgroundColor: colors.surfaceContainerLow }]}
            >
              {selected.map(b => {
                const n = spent(d, b);
                return (
                  <BudgetItem
                    key={b.id}
                    icon={categoryIcons[b.category] || ReceiptText}
                    title={labels[b.category]}
                    left={
                      (n > b.limit ? 'Vượt ' : 'Còn ') +
                      money(Math.abs(b.limit - n))
                    }
                    spent={used(n, b.limit)}
                    ratio={n / b.limit}
                    onPress={() => open(b)}
                  />
                );
              })}
            </View>
          </View>
        </>
      )}
    </>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  edge: { paddingHorizontal: 16 },
  left: {
    gap: 4,
    borderRadius: 16,
    paddingTop: 16,
    paddingLeft: 16,
    paddingRight: 8,
    paddingBottom: 8,
  },
  progress: { gap: 6, paddingTop: 8, paddingRight: 8 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  warning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: { paddingTop: 8, paddingHorizontal: 24 },
  list: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
});
