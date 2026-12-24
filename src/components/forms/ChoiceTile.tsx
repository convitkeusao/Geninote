import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { AppIcon } from '../icons/icons';
import { center, useAppTheme } from '../../theme';
import { Press } from '../buttons/Press';
import { Text } from '../text/Text';

/** A grey circle with its name; the chosen one is black, or white on a black page. */
export function ChoiceTile({
  label,
  icon: Glyph,
  on = false,
  off = false,
  button = false,
  columns = 4,
  onPress,
}: {
  label: string;
  icon: AppIcon;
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
    <Press
      onPress={onPress}
      disabled={off}
      accessibilityRole={button ? 'button' : 'radio'}
      accessibilityState={button ? undefined : { selected: on, disabled: off }}
      accessibilityLabel={label}
      style={[s.tile, { width: `${100 / columns}%` }, off && s.off]}
    >
      <View
        style={[
          s.circle,
          { backgroundColor: on ? colors.onSplash : colors.iconGround },
        ]}
      >
        <Glyph size={24} color={on ? colors.splash : colors.onSplash} />
      </View>
      <Text
        variant="labelMedium"
        maxFontSizeMultiplier={1.15}
        numberOfLines={1}
        style={{ color: on ? colors.onSplash : colors.onSplashMuted }}
      >
        {label}
      </Text>
    </Press>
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
    rowGap: 8,
    paddingHorizontal: 16,
  },
  tile: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    borderRadius: 12,
  },
  off: { opacity: 0.38 },
  circle: { ...center, width: 48, height: 48, borderRadius: 24 },
});
