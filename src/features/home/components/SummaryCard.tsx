import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import type { AppIcon } from '../../../components/icons/icons';
import { componentSize, useAppTheme } from '../../../theme';

/** Summary card on Home: icon, label and amount on surface-container-high. */
export function SummaryCard({
  icon,
  label,
  amount,
  onPress,
}: {
  icon: AppIcon;
  label: string;
  amount: string;
  onPress?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <TouchableRipple
      borderless
      onPress={onPress}
      accessibilityLabel={label + ', ' + amount}
      style={[s.summary, { backgroundColor: colors.surfaceContainerHigh }]}
    >
      <View style={s.summaryBody}>
        {React.createElement(icon, { size: 24, color: colors.onSurface })}
        <Text variant="bodyMedium" style={s.summaryLabel}>
          {label}
        </Text>
        <Text variant="titleLarge" numberOfLines={1} adjustsFontSizeToFit>
          {amount}
        </Text>
      </View>
    </TouchableRipple>
  );
}

const s = StyleSheet.create({
  summary: { flex: 1, borderRadius: 16 },
  summaryBody: { minHeight: componentSize.card, gap: 4, padding: 16 },
  summaryLabel: { marginTop: 'auto' },
});
