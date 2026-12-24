import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { strongTheme, useAppTheme, ThemeProvider } from '../../theme';
import { Press } from '../buttons/Press';

/** A flat box with round corners, told apart from the page by its ground. */
export function Card({
  label,
  onPress,
  list,
  strong,
  style,
  children,
}: {
  /** For screen readers, when the card can be pressed. */
  label?: string;
  onPress?: () => void;
  /** Holds rows, which have margins of their own. */
  list?: boolean;
  /** Black, or white on a black page: for the one main amount of a page. */
  strong?: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const theme = useAppTheme();
  const { colors } = theme;
  const box = [
    s.card,
    !list && s.body,
    strong && s.strong,
    { backgroundColor: strong ? colors.onSplash : colors.card },
    style,
  ];
  const body = strong ? (
    <ThemeProvider theme={strongTheme(theme)}>{children}</ThemeProvider>
  ) : (
    children
  );
  return onPress ? (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={box}
    >
      {body}
    </Press>
  ) : (
    <View style={box}>{body}</View>
  );
}

const s = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 24,
    overflow: 'hidden',
  },
  body: { padding: 16, gap: 16 },
  strong: { padding: 24, borderRadius: 28 },
});
