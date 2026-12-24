import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { ThemeProvider, TouchableRipple } from 'react-native-paper';
import { strongTheme, useAppTheme } from '../../theme';
import { shade } from '../../theme/colors';

/** A large raised box with round corners. */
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
    shade,
    { backgroundColor: strong ? colors.onSplash : colors.card },
    style,
  ];
  const inside = <View style={list ? s.list : s.body}>{children}</View>;
  const body = strong ? (
    <ThemeProvider theme={strongTheme(theme)}>{inside}</ThemeProvider>
  ) : (
    inside
  );
  return onPress ? (
    <TouchableRipple
      borderless
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={box}
    >
      {body}
    </TouchableRipple>
  ) : (
    <View style={box}>{body}</View>
  );
}

const s = StyleSheet.create({
  card: {
    marginHorizontal: 24,
    marginVertical: 8,
    borderRadius: 32,
    overflow: 'hidden',
  },
  body: { padding: 20, gap: 20 },
  // Everything in them is 20 from the edge too.
  list: { marginHorizontal: -4, paddingVertical: 8 },
});
