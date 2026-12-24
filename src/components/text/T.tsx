import React from 'react';
import { Text } from 'react-native';
import { useAppTheme, font } from '../../theme';

/** The sizes in use, each with its line height. */
const lines = { 12: 16, 14: 20, 16: 24, 22: 28 };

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
  size?: keyof typeof lines;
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
        lineHeight: lines[size],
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
