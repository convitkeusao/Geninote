import React from 'react';
import {
  View,
  AccessibilityRole,
  Pressable,
  ViewStyle,
  StyleProp,
  StyleSheet,
} from 'react-native';
import { useAppTheme } from '../../theme';

/** Anything that can be pressed. Shows Android's ripple and reaches at least 48dp. */
export function Tap({
  children,
  onPress,
  style,
  label,
  role = 'button',
  selected,
  slop,
  onDark = false,
}: {
  children?: React.ReactNode;
  role?: AccessibilityRole;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  label?: string;
  /** Extra reach above and below, for controls drawn smaller than 48dp. */
  slop?: number;
  /** Content on primary or error: the ripple is light as well. */
  onDark?: boolean;
}) {
  const { colors } = useAppTheme();
  return onPress ? (
    <Pressable
      accessibilityRole={role}
      accessibilityState={selected === undefined ? undefined : { selected }}
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={slop ? { top: slop, bottom: slop } : undefined}
      android_ripple={{
        color: onDark ? colors.onPrimary + '40' : colors.onSurface + '1F',
        foreground: true,
      }}
      style={[s.clip, style]}
    >
      {children}
    </Pressable>
  ) : (
    <View style={style}>{children}</View>
  );
}

const s = StyleSheet.create({
  // Keeps the ripple inside rounded corners.
  clip: { overflow: 'hidden' },
});
