import React from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Button as PaperButton } from 'react-native-paper';
import { useAppTheme } from '../../theme';
import { google, shade } from '../../theme/colors';

/** Every button with words on it; "kind" is how much it stands out. */
export function Button({
  title,
  onPress,
  kind = 'main',
  busy = false,
  off = false,
  tall = false,
  style,
}: {
  title: string;
  onPress: () => void;
  /**
   * main: the one of the page, white; outline: beside others;
   * text: in a dialog; soft: in a card, 40 high; quiet: the way around the main one; danger: deletes.
   */
  kind?: 'main' | 'outline' | 'text' | 'soft' | 'quiet' | 'danger';
  /** Working: it keeps its look but cannot be pressed. */
  busy?: boolean;
  /** Cannot be pressed now, and looks faint. */
  off?: boolean;
  /** 56 high, as the main one always is. */
  tall?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useAppTheme();
  const main = kind === 'main';
  const soft = kind === 'soft';
  const [ink, ground] = {
    main: [google.text, colors.main],
    outline: [colors.onSplash, colors.raised],
    text: [colors.primary, undefined],
    soft: [colors.onSplash, colors.soft],
    quiet: [colors.onSplashMuted, undefined],
    danger: [colors.onError, colors.error],
  }[kind];
  return (
    <PaperButton
      // Raised, as the cards are.
      mode={!ground ? 'text' : kind === 'danger' ? 'contained' : 'elevated'}
      onPress={onPress}
      accessibilityLabel={title}
      loading={busy}
      disabled={busy || off}
      theme={
        main
          ? {
              colors: { surfaceDisabled: ground, onSurfaceDisabled: ink },
            }
          : undefined
      }
      textColor={ink}
      buttonColor={ground}
      style={[
        s.round,
        { shadowColor: shade.shadowColor },
        main && off && s.off,
        style,
      ]}
      contentStyle={
        soft ? s.short : main && off ? s.flat : main || tall ? s.tall : s.low
      }
      hitSlop={soft ? 4 : undefined}
      labelStyle={kind === 'text' || kind === 'danger' ? s.small : s.label}
      children={title}
    />
  );
}

const s = StyleSheet.create({
  round: { borderRadius: 28 },
  // Flat, so a line shows where it is.
  off: { opacity: 0.4, borderWidth: 1, borderColor: google.line },
  flat: { height: 54 },
  tall: { height: 56 },
  low: { height: 48 },
  short: { height: 40 },
  // M3's title/medium; with less around it, larger text on the phone is not cut.
  label: {
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0.15,
    marginVertical: 4,
  },
  small: { fontSize: 15, lineHeight: 20 },
});
