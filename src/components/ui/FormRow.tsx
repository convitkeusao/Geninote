import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { ChevronRight, type AppIcon } from '../icons/icons';
import { useAppTheme } from '../../theme';

/** Form row: 64dp, small label above the value. */
export function FormRow({
  icon,
  label,
  value,
  chevron = true,
  onPress,
}: {
  icon: AppIcon;
  label: string;
  value: string;
  chevron?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <TouchableRipple
      onPress={onPress}
      accessibilityLabel={label + ', ' + value}
    >
      <View style={[s.row, s.formRow]}>
        {React.createElement(icon, {
          size: 24,
          color: colors.onSurfaceVariant,
        })}
        <View style={s.grow}>
          <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
            {label}
          </Text>
          <Text variant="bodyLarge">{value}</Text>
        </View>
        {chevron && <ChevronRight size={24} color={colors.onSurfaceVariant} />}
      </View>
    </TouchableRipple>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  formRow: { minHeight: 64, paddingHorizontal: 16, paddingVertical: 8 },
});
