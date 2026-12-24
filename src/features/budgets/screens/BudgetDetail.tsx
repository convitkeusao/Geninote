/** One budget: what is left, then what was spent on it that month. */
import React from 'react';
import { StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import {
  categoryLook,
  DetailPage,
  ItemList,
  Note,
  ProgressBar,
  Total,
} from '../../../components';
import {
  Budget,
  Data,
  Entry,
  labels,
  monthName,
  newestFirst,
  dayHeading,
  signed,
  spent,
} from '../../../domain/domain';
import { useAppTheme } from '../../../theme';
import { used } from '../utils/budgetText';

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
  const over = spending > limit;
  const entries = newestFirst(
    data.entries.filter(
      e =>
        e.kind === 'expense' &&
        e.category === category &&
        e.date.startsWith(month),
    ),
  );
  return (
    <DetailPage
      title={
        labels[category] +
        (month === today.slice(0, 7) ? '' : ' · ' + monthName(month, today))
      }
      what="ngân sách"
      back={back}
      edit={edit}
      remove={remove}
    >
      <Total
        label={over ? 'Vượt' : 'Còn lại'}
        amount={Math.abs(limit - spending)}
        late={over}
      >
        <ProgressBar
          value={spending / limit}
          color={categoryLook(category).fill}
          late={over}
        />
        <Note>{'Đã chi ' + used(spending, limit)}</Note>
      </Total>
      {!entries.length && (
        <Text
          variant="bodyLarge"
          style={[s.none, { color: colors.onSplashMuted }]}
        >
          Chưa có khoản chi nào
        </Text>
      )}
      {entries.length > 0 && (
        <ItemList
          items={entries.map(e => ({
            id: e.id,
            title: e.note.trim() || labels[category],
            detail: dayHeading(e.date, today),
            amount: signed(e.amount, false),
            onPress: () => openEntry(e),
          }))}
        />
      )}
    </DetailPage>
  );
}

const s = StyleSheet.create({
  none: { paddingTop: 24, textAlign: 'center' },
});
