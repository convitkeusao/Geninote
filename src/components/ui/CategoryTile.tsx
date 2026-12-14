import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import type { AppIcon } from '../icons/icons';
import { useAppTheme } from '../../theme';

/** Category tile: the circle morphs to a 16dp square when selected. */
export function CategoryTile({
  icon,
  label,
  selected,
  onPress,
}: {
  icon: AppIcon;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <TouchableRipple
      borderless
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      style={s.tile}
    >
      <View style={s.tileBody}>
        <View
          style={[
            s.tileIcon,
            selected
              ? { borderRadius: 16, backgroundColor: colors.primary }
              : { backgroundColor: colors.secondaryContainer },
          ]}
        >
          {React.createElement(icon, {
            size: 24,
            color: selected ? colors.onPrimary : colors.onSecondaryContainer,
          })}
        </View>
        <Text
          variant="labelMedium"
          numberOfLines={1}
          style={{
            color: selected ? colors.onSurface : colors.onSurfaceVariant,
          }}
        >
          {label}
        </Text>
      </View>
    </TouchableRipple>
  );
}

const s = StyleSheet.create({
  tile: { width: 84, borderRadius: 16 },
  tileBody: { alignItems: 'center', gap: 6, paddingVertical: 8 },
  tileIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
