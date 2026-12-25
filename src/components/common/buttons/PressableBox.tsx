import React from 'react';
import { View, AccessibilityRole, ViewStyle, StyleProp } from 'react-native';
import { PressableBase } from './PressableBase';

export function PressableBox({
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
    <PressableBase
      accessibilityRole={role}
      accessibilityState={selected === undefined ? undefined : { selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={style}
    >
      {children}
    </PressableBase>
  ) : (
    <View style={style}>{children}</View>
  );
}
