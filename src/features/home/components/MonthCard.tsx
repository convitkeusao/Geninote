import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { CalendarDays } from '../../../components/icons/icons';
import { money } from '../../../domain/domain';
import { useProgress } from '../../../hooks/motion';
import { componentSize, useAppTheme } from '../../../theme';

/** "Thu chi tháng này": both sums, how much of the income is spent, and the key with the month. */
export function MonthCard(p: {
  month: number;
  income: number;
  expense: number;
  openIncome: () => void;
  openExpense: () => void;
}) {
  const { colors } = useAppTheme();
  const filled = useProgress({ duration: 500 });
  const { income, expense } = p;
  const part = income ? Math.min(1, expense / income) : expense ? 1 : 0;
  const sum = (
    label: string,
    amount: number,
    onPress: () => void,
    end?: boolean,
  ) => (
    <TouchableRipple
      borderless
      hitSlop={12}
      onPress={onPress}
      accessibilityLabel={label + ' tháng ' + p.month + ', ' + money(amount)}
      style={s.sum}
    >
      <Text
        variant="titleMedium"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={end && s.end}
      >
        {money(amount)}
      </Text>
    </TouchableRipple>
  );
  const key = (label: string, dot: string) => (
    <View style={s.key}>
      <View style={[s.dot, { backgroundColor: dot }]} />
      <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
        {label}
      </Text>
    </View>
  );
  return (
    <View style={[s.card, { backgroundColor: colors.surfaceContainerHigh }]}>
      <View style={s.sums}>
        {sum('Thu', income, p.openIncome)}
        {sum('Chi', expense, p.openExpense, true)}
      </View>
      <View style={s.bar}>
        {part > 0 && (
          <Animated.View
            style={[
              s.spent,
              part === 1 && s.whole,
              {
                flex: part,
                backgroundColor: colors.secondary,
                transform: [{ scaleX: filled }],
              },
            ]}
          />
        )}
        {part < 1 && (
          <View
            style={[
              s.left,
              !part && s.whole,
              {
                flex: 1 - part,
                backgroundColor: income
                  ? colors.primaryContainer
                  : colors.surfaceContainerHighest,
              },
            ]}
          />
        )}
      </View>
      <View style={s.foot}>
        {key('Thu', colors.primaryContainer)}
        {key('Chi', colors.secondary)}
        <View style={[s.chip, { backgroundColor: colors.secondaryContainer }]}>
          <CalendarDays size={16} color={colors.onSecondaryContainer} />
          <Text
            variant="labelLarge"
            style={{ color: colors.onSecondaryContainer }}
          >
            {'Tháng ' + p.month}
          </Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    minHeight: componentSize.card,
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: 16,
    padding: 16,
  },
  sums: { flexDirection: 'row', gap: 12 },
  sum: { flex: 1, borderRadius: 8 },
  end: { textAlign: 'right' },
  key: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  bar: { flexDirection: 'row', gap: 2, height: 10 },
  spent: {
    borderRadius: 2,
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
    transformOrigin: 'left',
  },
  left: {
    borderRadius: 2,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
  },
  whole: {
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
  },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  chip: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 8,
    paddingLeft: 8,
    paddingRight: 10,
    paddingVertical: 4,
  },
});
