import React, { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from 'react-native-paper';
import {
  CalendarDays,
  EventRepeat,
  Info,
} from '../../../components/icons/icons';
import {
  Budget,
  Data,
  expense,
  labels,
  money,
  monthTitle,
  shortMoney,
  spent,
  uid,
} from '../../../domain/domain';
import { withBudget } from '../../../domain/finance';
import { notify } from '../../../components/overlays/Overlays';
import { Amount } from '../../../components/ui/Amount';
import { CategoryPicker, common } from '../../../components/ui/CategoryPicker';
import { PillItem } from '../../../components/ui/Pill';
import { PageFooter } from '../../../components/ui/PageFooter';
import { Toggle } from '../../../components/ui/Toggle';
import { categoryIcons } from '../../../components/ui/categoryIcons';
import { FormScroll } from '../../../components/ui/FormScroll';
import { KeyboardRoom } from '../../../components/ui/KeyboardRoom';
import { LeadingIcon } from '../../../components/ui/LeadingIcon';
import { PageHeader } from '../../../components/ui/PageHeader';
import { useAppTheme } from '../../../theme';
import { useUnsaved } from '../../../hooks/unsaved';

/** Four round amounts, starting just below the limit being changed. */
export function limitPresets(limit?: number) {
  if (!limit) return [1, 2, 3, 5].map(n => n * 1_000_000);
  const step = 10 ** Math.max(3, Math.floor(Math.log10(limit)));
  const first = Math.max(1, Math.floor(limit / step) - 1);
  return [0, 1, 2, 3].map(n => (first + n) * step);
}

// The ones shown first are also the first to be suggested.
const categories = [...common, ...Object.keys(expense)];

/** 21 · Thêm ngân sách, and 21b to change one: its category stays. */
export function BudgetForm({
  data,
  budget,
  month,
  today,
  back,
  save,
  remove,
}: {
  data: Data;
  budget?: Budget;
  month: string;
  today: string;
  back: () => void;
  save: (data: Data) => void;
  remove: (budget: Budget) => void;
}) {
  const { colors } = useAppTheme();
  const { top } = useSafeAreaInsets();
  const taken = new Set(
    data.budgets.filter(b => b.month === month).map(b => b.category),
  );
  const [category, setCategory] = useState(
    budget?.category ?? categories.find(key => !taken.has(key)),
  );
  const [limit, setLimit] = useState(String(budget?.limit ?? ''));
  const [repeat, setRepeat] = useState(
    !budget || !!data.repeatBudgets?.includes(budget.category),
  );
  useUnsaved(category, limit, repeat);
  const muted = colors.onSurfaceVariant;
  const submit = () => {
    Keyboard.dismiss();
    if (!category) return notify('Mọi danh mục đã có ngân sách tháng này');
    if (!Number(limit)) return notify('Nhập hạn mức lớn hơn 0');
    save(
      withBudget(
        data,
        { id: budget?.id ?? uid(), category, month, limit: Number(limit) },
        repeat,
        today,
      ),
    );
  };
  return (
    <KeyboardRoom above={top} style={s.grow}>
      <PageHeader
        title={budget ? 'Sửa ngân sách' : 'Thêm ngân sách'}
        back={back}
        closing
      />
      <FormScroll contentStyle={s.form}>
        {budget ? (
          <View
            style={[s.fixed, { backgroundColor: colors.surfaceContainerLow }]}
          >
            <LeadingIcon icon={categoryIcons[budget.category]} />
            <View style={s.grow}>
              <Text variant="bodyLarge">{labels[budget.category]}</Text>
              <Text variant="bodySmall" style={{ color: muted }}>
                {monthTitle(month) + ' · đã chi ' + money(spent(data, budget))}
              </Text>
            </View>
          </View>
        ) : (
          <View
            style={[s.when, { backgroundColor: colors.surfaceContainerHigh }]}
          >
            <CalendarDays size={18} color={muted} />
            <Text variant="titleSmall" style={{ color: muted }}>
              {monthTitle(month)}
            </Text>
          </View>
        )}
        <Amount
          caption="Hạn mức"
          label="Hạn mức"
          value={limit}
          set={setLimit}
        />
        <View style={s.presets}>
          {limitPresets(budget?.limit).map(value => (
            <PillItem
              key={value}
              alone
              label={shortMoney(value)}
              on={Number(limit) === value}
              onPress={() => setLimit(String(value))}
            />
          ))}
        </View>
        {!budget && (
          <>
            <View style={s.picker}>
              <CategoryPicker
                kind="expense"
                value={category}
                set={setCategory}
                taken={taken}
              />
            </View>
            {taken.size > 0 && (
              <View style={[s.note, s.indent]}>
                <Info size={16} color={muted} />
                <Text variant="bodySmall" style={[s.grow, { color: muted }]}>
                  Danh mục bị mờ là đã có ngân sách
                </Text>
              </View>
            )}
          </>
        )}
        <View
          style={[s.repeat, { backgroundColor: colors.surfaceContainerLow }]}
        >
          <EventRepeat size={22} color={muted} />
          <Text variant="bodyLarge" style={s.grow}>
            Lặp lại mỗi tháng
          </Text>
          <Toggle
            label="Lặp lại mỗi tháng"
            value={repeat}
            onValueChange={() => setRepeat(!repeat)}
          />
        </View>
      </FormScroll>
      <PageFooter
        title={budget ? 'Lưu thay đổi' : 'Lưu ngân sách'}
        onPress={submit}
        ready={Number(limit) > 0}
        remove={
          budget && {
            title: 'Xóa ngân sách',
            onPress: () => remove(budget),
          }
        }
      />
    </KeyboardRoom>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  form: { gap: 20, paddingTop: 4, paddingHorizontal: 16, paddingBottom: 20 },
  fixed: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  when: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  presets: { flexDirection: 'row', gap: 8 },
  indent: { paddingLeft: 8 },
  picker: { paddingHorizontal: 8 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  repeat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 16,
    paddingHorizontal: 16,
    // The switch is 48dp high to touch, 32dp to see.
    paddingVertical: 4,
  },
});
