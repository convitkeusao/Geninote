import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { center, componentSize, useAppTheme } from '../../../theme';
import { Text } from '../text/Text';
import { PressableBase } from './PressableBase';

export function Button({
  title,
  onPress,
  kind = 'main',
  busy = false,
  off = false,
  big = false,
  style,
}: {
  title: string;
  onPress: () => void;
  kind?: 'main' | 'outline' | 'text' | 'soft' | 'quiet' | 'danger' | 'strong';
  busy?: boolean;
  off?: boolean;
  big?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useAppTheme();
  const [ink, ground] = {
    main: [colors.onPrimary, colors.primary],
    outline: [colors.onSplash],
    text: [colors.onSplash],
    soft: [colors.onSplash],
    quiet: [colors.onSplashMuted],
    danger: [colors.onError, colors.error],
    strong: [colors.onPrimary, colors.primary],
  }[kind];
  const strong = kind === 'strong';
  const lined = kind === 'outline' || kind === 'soft';
  const color = off ? colors.onDisabled : ink;
  return (
    <PressableBase
      onPress={onPress}
      disabled={busy || off}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: busy || off, busy }}
      hitSlop={4}
      style={[
        s.button,
        lined && { borderWidth: 1, borderColor: colors.outline },
        ground
          ? { backgroundColor: off ? colors.disabled : ground }
          : !lined && s.bare,
        strong && s.strong,
        style,
      ]}
    >
      {busy && <ActivityIndicator size={strong ? 24 : 16} color={color} />}
      <Text
        variant={big ? 'titleMedium' : 'labelLarge'}
        numberOfLines={1}
        style={[s.label, strong && s.strongLabel, { color }]}
      >
        {title}
      </Text>
    </PressableBase>
  );
}

const s = StyleSheet.create({
  button: {
    ...center,
    flexDirection: 'row',
    gap: 8,
    minWidth: 64,
    minHeight: componentSize.button,
    borderRadius: 20,
    paddingHorizontal: 24,
  },
  bare: { paddingHorizontal: 12 },
  strong: {
    minHeight: componentSize.strongButton,
    borderRadius: componentSize.strongButton / 2,
    gap: 12,
  },
  label: { flexShrink: 1 },
  strongLabel: { fontSize: 18, lineHeight: 26 },
});
