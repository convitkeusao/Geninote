import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import {
  blockGap,
  strongTheme,
  useAppTheme,
  ThemeProvider,
} from '../../../theme';
import { PressableBase } from '../buttons/PressableBase';

export function Card({
  label,
  onPress,
  list,
  strong,
  style,
  children,
}: {
  label?: string;
  onPress?: () => void;
  list?: boolean;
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
    { backgroundColor: strong ? colors.hero : colors.card },
    style,
  ];
  const body = strong ? (
    <ThemeProvider theme={strongTheme(theme)}>{children}</ThemeProvider>
  ) : (
    children
  );
  return onPress ? (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={box}
    >
      {body}
    </PressableBase>
  ) : (
    <View style={box}>{body}</View>
  );
}

const s = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: blockGap / 2,
    borderRadius: 24,
    overflow: 'hidden',
  },
  body: { padding: 16, gap: 16 },
  strong: { padding: 24, borderRadius: 28 },
});
