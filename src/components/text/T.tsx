import React from 'react';
import { Text } from 'react-native';
import { useAppTheme, font } from '../../theme';

/** The sizes in use, each with Material 3's letter spacing: slightly open when small. */
const spacing = { 13: 0.4, 15: 0.1, 16: 0.15, 22: 0 };

/** Words in dialogs, sheets and messages. */
export function T({
  children,
  size = 16,
  color,
  bold = false,
  mid = false,
  flex = false,
}: {
  children?: React.ReactNode;
  size?: keyof typeof spacing;
  color?: string;
  bold?: boolean;
  mid?: boolean;
  flex?: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <Text
      style={{
        fontSize: size,
        color: color || colors.onSurface,
        ...font(bold),
        letterSpacing: spacing[size],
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
