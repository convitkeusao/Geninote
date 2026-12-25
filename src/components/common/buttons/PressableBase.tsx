import React from 'react';
import { Pressable, type PressableProps, type StyleProp } from 'react-native';
import type { ViewStyle } from 'react-native';

export const PressableBase = ({
  disabled,
  ...rest
}: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) => (
  <Pressable {...rest} disabled={disabled || !rest.onPress} />
);
