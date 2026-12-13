import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { Check, DropDown, type AppIcon } from '../icons/icons';
import { useAppTheme } from '../../theme';

/** Filter chip: 32dp, outlined when off, tonal with a check when on. */
export function FilterChip({
  label,
  selected,
  trailing = DropDown,
  onPress,
}: {
  label: string;
  selected: boolean;
  /** Null for a chip that opens nothing. */
  trailing?: AppIcon | null;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const color = selected
    ? colors.onSecondaryContainer
    : colors.onSurfaceVariant;
  return (
    <TouchableRipple
      borderless
      onPress={onPress}
      hitSlop={{ top: 8, bottom: 8 }}
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={[
        s.chip,
        selected
          ? { backgroundColor: colors.secondaryContainer }
          : { borderWidth: 1, borderColor: colors.outlineVariant },
      ]}
    >
      <View
        style={[s.chipBody, !trailing && s.chipPlain, selected && s.chipOn]}
      >
        {selected && <Check size={18} color={color} />}
        <Text variant="labelMedium" style={{ color }}>
          {label}
        </Text>
        {trailing && React.createElement(trailing, { size: 18, color })}
      </View>
    </TouchableRipple>
  );
}

const s = StyleSheet.create({
  chip: { height: 32, borderRadius: 8 },
  chipBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 16,
    // 8dp beside the arrow (M3), so all three chips fit on a phone.
    paddingRight: 8,
  },
  chipPlain: { gap: 4, paddingLeft: 12, paddingRight: 12 },
  chipOn: { paddingLeft: 8 },
});
