import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { type DebtPerson, dueText, money, pretty } from '../../domain/domain';
import { useAppTheme } from '../../theme';
import { LetterAvatar } from './LetterAvatar';

/** One unpaid debt: overdue ones are red. */
export function DebtPersonRow({
  person: x,
  today,
  onPress,
}: {
  person: DebtPerson;
  today: string;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const theirs = x.kind === 'lent';
  const late = !!x.due && x.due < today;
  const amount = (theirs ? '+' : '−') + money(x.amount);
  const when = x.due
    ? 'Hạn ' +
      pretty(x.due.slice(5)) +
      ' · ' +
      dueText(x.due, today).toLowerCase()
    : 'Không đặt hạn';
  return (
    <TouchableRipple
      onPress={onPress}
      accessibilityLabel={[x.name, when, amount].join(', ')}
    >
      <View style={[s.row, s.debt]}>
        <LetterAvatar
          name={x.name}
          tone={late ? 'error' : theirs ? 'primary' : 'secondary'}
        />
        <View style={s.grow}>
          <Text variant="bodyLarge" numberOfLines={1}>
            {x.name}
          </Text>
          <Text
            variant="bodySmall"
            style={{ color: late ? colors.error : colors.onSurfaceVariant }}
          >
            {when}
          </Text>
        </View>
        <View style={s.trailing}>
          <Text
            variant="labelLarge"
            style={{ color: theirs ? colors.primary : colors.onSurface }}
          >
            {amount}
          </Text>
          <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
            {theirs ? 'nợ mình' : 'mình nợ'}
          </Text>
        </View>
      </View>
    </TouchableRipple>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  trailing: { alignItems: 'flex-end' },
  debt: { paddingHorizontal: 16, paddingVertical: 8 },
});
