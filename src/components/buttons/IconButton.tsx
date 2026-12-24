import React from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { center, useAppTheme } from '../../theme';
import type { AppIcon } from '../icons/icons';
import { Press } from './Press';

/** A button that is only an icon; without onPress it is faint and does nothing. */
export function IconButton({
  icon: Glyph,
  label,
  onPress,
  size = 24,
  style,
}: {
  icon: AppIcon;
  label: string;
  onPress?: () => void;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useAppTheme();
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !onPress }}
      onPress={onPress}
      style={[s.button, style]}
    >
      <Glyph
        size={size}
        color={onPress ? colors.onSplash : colors.onDisabled}
      />
    </Press>
  );
}

const s = StyleSheet.create({
  button: { ...center, width: 48, height: 48, borderRadius: 24 },
});
