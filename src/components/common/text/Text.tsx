import React from 'react';
import { Text as NativeText, type TextProps } from 'react-native';
import { fonts, useAppTheme } from '../../../theme';

export function Text({
  variant = 'default',
  style,
  ...rest
}: TextProps & { variant?: keyof typeof fonts }) {
  const { colors } = useAppTheme();
  return (
    <NativeText
      {...rest}
      style={[fonts[variant], { color: colors.onSurface }, style]}
    />
  );
}
