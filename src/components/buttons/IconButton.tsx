import React from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { IconButton as PaperIconButton } from 'react-native-paper';
import { useAppTheme } from '../../theme';
import type { AppIcon } from '../icons/icons';

/** A button that is only an icon; without onPress it is faint and does nothing. */
export function IconButton({
  icon,
  label,
  onPress,
  size,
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
    <PaperIconButton
      icon={icon}
      size={size}
      iconColor={colors.onSplash}
      accessibilityLabel={label}
      onPress={onPress}
      disabled={!onPress}
      style={[s.button, style]}
    />
  );
}

const s = StyleSheet.create({
  button: { width: 48, height: 48, margin: 0 },
});
