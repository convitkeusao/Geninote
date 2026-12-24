import React from 'react';
import { Pressable, type PressableProps, type StyleProp } from 'react-native';
import type { ViewStyle } from 'react-native';

/**
 * What can be pressed. Nothing shows under a finger; Android draws the line around what a
 * keyboard is on (res/drawable/focus.xml).
 */
export const Press = ({
  disabled,
  ...rest
}: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) => (
  <Pressable {...rest} disabled={disabled || !rest.onPress} />
);
