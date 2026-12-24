import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import type { Look } from '../media/looks';
import { useAppTheme } from '../../theme';
import { Pop } from '../motion/Pop';
import { shade } from '../../theme/colors';

/** A raised circle with its name; the chosen one is filled with its colour. */
export function ChoiceTile({
  label,
  icon: Glyph,
  fill,
  ink,
  on = false,
  off = false,
  button = false,
  columns = 4,
  onPress,
}: Look & {
  label: string;
  on?: boolean;
  /** Shown faint and cannot be chosen. */
  off?: boolean;
  /** It opens something and is not a choice itself. */
  button?: boolean;
  columns?: number;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <TouchableRipple
      borderless
      onPress={onPress}
      disabled={off}
      accessibilityRole={button ? 'button' : 'radio'}
      accessibilityState={button ? undefined : { selected: on, disabled: off }}
      accessibilityLabel={label}
      style={[s.tile, { width: `${100 / columns}%` }, off && s.off]}
    >
      <View style={s.body}>
        <Pop
          // Android loses the round corners of one that only gets its colour later.
          key={String(on)}
          from={on ? 0.8 : 1}
          style={[
            s.circle,
            {
              backgroundColor: on ? fill : colors.iconGround,
              ...shade,
            },
          ]}
        >
          <Glyph size={24} color={on ? ink : colors.onSplash} />
        </Pop>
        <Text
          variant="bodySmall"
          maxFontSizeMultiplier={1.15}
          numberOfLines={1}
          style={[
            s.label,
            on && s.labelOn,
            { color: on ? colors.onSplash : colors.onSplashMuted },
          ]}
        >
          {label}
        </Text>
      </View>
    </TouchableRipple>
  );
}

/** The rows the tiles stand in. */
export const Choices = ({ children }: { children: React.ReactNode }) => (
  <View style={s.tiles}>{children}</View>
);

const s = StyleSheet.create({
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 4,
    paddingHorizontal: 24,
  },
  tile: { borderRadius: 16 },
  off: { opacity: 0.38 },
  body: { alignItems: 'center', gap: 6, paddingVertical: 4 },
  circle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 13, lineHeight: 20, letterSpacing: 0 },
  labelOn: { fontFamily: 'sans-serif-medium' },
});
