import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { categoryLook, ItemList } from '../../../components';
import {
  type Entry,
  dayHeading,
  labels,
  money,
  plus,
  signed,
} from '../../../domain/domain';
import { useAppTheme } from '../../../theme';

type GroupProps = {
  date: string;
  today: string;
  entries: Entry[];
  /** Only the first one is kept, so it must not depend on anything but the entry. */
  open: (entry: Entry) => void;
};
/** One day and what was written down for it. */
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
          variant="titleSmall"
          accessibilityRole="header"
          style={[s.grow, muted]}
        >
          {dayHeading(date, today)}
        </Text>
        {/* One line alone says it already. */}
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

/** Days already on screen are not drawn again when the list grows or a menu opens. */
export const HistoryGroup = React.memo(
  Group,
  (a, b) =>
    a.date === b.date &&
    a.today === b.today &&
    a.entries.length === b.entries.length &&
    a.entries.every((e, n) => e === b.entries[n]),
);

const s = StyleSheet.create({
  // The total ends where the amounts below do.
  day: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 12,
    paddingLeft: 24,
    paddingRight: 44,
  },
  grow: { flex: 1 },
});
