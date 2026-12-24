import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import {
  Card,
  AmountInput,
  CategoryChoice,
  categoryLook,
  common,
  Form,
  RoundIcon,
  ToggleRow,
} from '../../../components';
import { notify } from '../../../components/overlays/Overlays';
import {
  Budget,
  Data,
  expense,
  labels,
  monthName,
  uid,
} from '../../../domain/domain';
import { withBudget } from '../../../domain/finance';
import { useUnsaved } from '../../../hooks/unsaved';
import { useAppTheme } from '../../../theme';

// The ones shown first are also the first to be suggested.
const categories = [...common, ...Object.keys(expense)];

/** A new budget, or one being changed: its category stays. */
export function BudgetForm({
  data,
  budget,
  month,
  today,
  back,
  save,
}: {
  data: Data;
  budget?: Budget;
  month: string;
  today: string;
  back: () => void;
  save: (data: Data) => void;
}) {
  const { colors } = useAppTheme();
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
  const submit = () => {
    if (!category) return notify('Mọi danh mục đã có ngân sách tháng này');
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
    <Form
      title={
        budget
          ? 'Sửa ngân sách'
          : 'Ngân sách ' + monthName(month, today).toLowerCase()
      }
      back={back}
      ready={Number(limit) > 0}
      save={submit}
    >
      <AmountInput label="Hạn mức" value={limit} set={setLimit} />
      {budget ? (
        <View style={s.fixed}>
          <RoundIcon {...categoryLook(budget.category)} size={52} glyph={24} />
          <Text variant="bodyLarge" style={{ color: colors.onSplash }}>
            {labels[budget.category]}
          </Text>
        </View>
      ) : (
        <CategoryChoice
          kind="expense"
          value={category}
          set={setCategory}
          taken={taken}
        />
      )}
      <Card list>
        <ToggleRow
          last
          label="Lặp lại mỗi tháng"
          value={repeat}
          set={setRepeat}
        />
      </Card>
    </Form>
  );
}

const s = StyleSheet.create({
  fixed: { alignItems: 'center', gap: 8 },
});
