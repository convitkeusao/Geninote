import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { useAppTheme } from '../../theme';

/** Two choices in one pill: the chosen one is filled with primary. */
export function Pill<V extends string>({
  items,
  value,
  set,
  raised,
}: {
  items: [V, string][];
  value: V;
  set: (value: V) => void;
  /** On a sheet, which already is surfaceContainerHigh. */
  raised?: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        s.pill,
        {
          backgroundColor: raised
            ? colors.surfaceContainerHighest
            : colors.surfaceContainerHigh,
        },
      ]}
    >
      {items.map(([key, label]) => (
        <PillItem
          key={key}
          label={label}
          on={key === value}
          onPress={() => set(key)}
        />
      ))}
    </View>
  );
}

export function PillItem({
  label,
  on,
  onPress,
  alone,
  raised,
}: {
  label: string;
  on: boolean;
  onPress: () => void;
  /** Not inside a Pill: it has its own ground. */
  alone?: boolean;
  raised?: boolean;
}) {
  const { colors } = useAppTheme();
  const ground = on
    ? colors.primary
    : alone && raised
    ? colors.surfaceContainerHighest
    : alone
    ? colors.surfaceContainerHigh
    : 'transparent';
  return (
    <TouchableRipple
      borderless
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: on }}
      style={[
        s.pillItem,
        alone ? s.pillAlone : s.pillShare,
        { backgroundColor: ground },
      ]}
    >
      <Text
        variant="labelLarge"
        style={{ color: on ? colors.onPrimary : colors.onSurfaceVariant }}
      >
        {label}
      </Text>
    </TouchableRipple>
  );
}

const s = StyleSheet.create({
  pill: { flexDirection: 'row', padding: 4, borderRadius: 24 },
  pillShare: { flex: 1 },
  pillItem: {
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /** As wide as its words need, sharing what is left of the row. */
  pillAlone: { flexGrow: 1, paddingHorizontal: 10 },
});
