import React from 'react';
import { View, AccessibilityRole, ViewStyle, StyleProp } from 'react-native';
import { Press } from './Press';

/** Anything that can be pressed; without onPress it is only a box. */
export function Tap({
  children,
  onPress,
  style,
  label,
  role = 'button',
  selected,
}: {
  children?: React.ReactNode;
  role?: AccessibilityRole;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  label?: string;
}) {
  return onPress ? (
    <Press
      accessibilityRole={role}
      accessibilityState={selected === undefined ? undefined : { selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={style}
    >
      {children}
    </Press>
  ) : (
    <View style={style}>{children}</View>
  );
}
