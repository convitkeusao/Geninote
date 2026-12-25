import React from 'react';
import { StyleSheet, View } from 'react-native';
import { categoryLook, ItemList, Text } from '../common';
import {
  type Entry,
  dayHeading,
  labels,
  money,
  plus,
  signed,
} from '../../utils';
import { useAppTheme } from '../../theme';

type GroupProps = {
  date: string;
  today: string;
  entries: Entry[];
  open: (entry: Entry) => void;
};
function Group({ date, today, entries, open }: GroupProps) {
  const { colors } = useAppTheme();
  const muted = { color: colors.onSplashMuted };
  const total = entries.reduce(
    (n, e) => n + (plus(e) ? e.amount : -e.amount),
    0,
  );
  return (
    <View>
      <View style={s.day}>
        <Text
          variant="labelLarge"
          accessibilityRole="header"
          style={[s.grow, muted]}
        >
          {dayHeading(date, today)}
        </Text>
        {entries.length > 1 && (
          <Text variant="bodyMedium" style={muted}>
            {(total > 0 ? '+' : '') + money(total)}
          </Text>
        )}
      </View>
      <ItemList
        items={entries.map(e => {
          const incoming = plus(e);
          const note = e.note.trim();
          return {
            id: e.id,
            look: categoryLook(e.category),
            title: note || labels[e.category],
            detail: note && labels[e.category],
            amount: signed(e.amount, incoming),
            onPress: () => open(e),
          };
        })}
      />
    </View>
  );
}

export const TransactionDayGroup = React.memo(
  Group,
  (a, b) =>
    a.date === b.date &&
    a.today === b.today &&
    a.entries.length === b.entries.length &&
    a.entries.every((e, n) => e === b.entries[n]),
);

const s = StyleSheet.create({
  day: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 8,
    paddingHorizontal: 16,
  },
  grow: { flex: 1 },
});
