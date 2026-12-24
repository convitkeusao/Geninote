import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { Look } from './looks';
import { useAppTheme } from '../../theme';
import { Text } from '../text/Text';

/** The first letter of the last word of a name. */
export const initial = (name = '') =>
  name.trim().split(/\s+/).pop()!.charAt(0).toUpperCase();

/** Or the first letter of a person's name. */
export type Mark = Pick<Look, 'icon'> | { letter: string };

/** An icon or a letter in black, or white on a dark ground, in the middle of a grey circle. */
export function RoundIcon({
  size = 40,
  glyph = Math.max(24, size / 2),
  ...mark
}: Mark & { size?: number; glyph?: number }) {
  const { colors } = useAppTheme();
  const color = colors.onSplash;
  return (
    <View
      style={[
        s.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.iconGround,
        },
      ]}
    >
      {'icon' in mark ? (
        <mark.icon size={glyph} color={color} />
      ) : (
        <Text
          variant="titleMedium"
          maxFontSizeMultiplier={1.2}
          style={{ color, fontSize: size * 0.42, lineHeight: size * 0.6 }}
        >
          {initial(mark.letter) || '?'}
        </Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
});
