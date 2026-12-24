import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { center, componentSize, useAppTheme } from '../../theme';
import { Text } from '../text/Text';
import { Press } from './Press';

/** Every button with words on it; "kind" is how much it stands out. */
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
  /**
   * main: the one of the page; outline: beside others; soft: the same in the strong card;
   * text: in a dialog; quiet: the way around the main one; danger: deletes;
   * strong: the large one at the bottom of a form or of the first pages.
   */
  kind?: 'main' | 'outline' | 'text' | 'soft' | 'quiet' | 'danger' | 'strong';
  /** Working: it keeps its look but cannot be pressed. */
  busy?: boolean;
  /** Cannot be pressed now, and looks faint. */
  off?: boolean;
  /** Larger words. */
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
    <Press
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
    </Press>
  );
}

const s = StyleSheet.create({
  button: {
    ...center,
    flexDirection: 'row',
    gap: 8,
    minWidth: 64,
    // Higher when the words are enlarged.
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
