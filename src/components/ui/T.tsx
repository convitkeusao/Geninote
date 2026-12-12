import React from 'react';
import { Text } from 'react-native';
import {
  useAppTheme,
  typeScale,
  type TextSize,
  font,
  tracking,
} from '../../theme';

export type Child = { children?: React.ReactNode };
export function T({
  children,
  size = typeScale.body,
  color,
  bold = false,
  mid = false,
  flex = false,
  lines,
}: Child & {
  size?: TextSize;
  color?: string;
  bold?: boolean;
  mid?: boolean;
  flex?: boolean;
  /** Cuts longer text off instead of wrapping. */
  lines?: number;
}) {
  const { colors } = useAppTheme();
  return (
    <Text
      allowFontScaling
      adjustsFontSizeToFit={size > typeScale.title}
      numberOfLines={size > typeScale.title ? 1 : lines}
      style={{
        fontSize: size,
        color: color || colors.onSurface,
        ...font(bold),
        letterSpacing: tracking(size),
        fontVariant: ['tabular-nums'],
        textAlign: mid ? 'center' : 'left',
        flexShrink: 1,
        flex: flex ? 1 : undefined,
      }}
    >
      {children}
    </Text>
  );
}
