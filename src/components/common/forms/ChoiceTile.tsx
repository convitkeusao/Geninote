import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { AppIcon } from '../icons/icons';
import { center, useAppTheme } from '../../../theme';
import { PressableBase } from '../buttons/PressableBase';
import { Text } from '../text/Text';

export function ChoiceTile({
  label,
  icon: Glyph,
  tone,
  on = false,
  off = false,
  button = false,
  columns = 4,
  onPress,
}: {
  label: string;
  icon: AppIcon;
  tone?: { fill: string; ink: string };
  on?: boolean;
  off?: boolean;
  button?: boolean;
  columns?: number;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const fill = tone?.fill ?? colors.primary;
  const ink = tone?.ink ?? colors.onPrimary;
  const rest = tone ? tone.fill + '33' : colors.iconGround;
  return (
    <PressableBase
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
          { backgroundColor: on ? fill : rest },
          on && s.chosen,
        ]}
      >
        <Glyph size={24} color={on ? ink : colors.onSplash} />
      </View>
      <Text
        variant="labelMedium"
        maxFontSizeMultiplier={1.15}
        numberOfLines={1}
        style={{ color: on ? colors.onSplash : colors.onSplashMuted }}
      >
        {label}
      </Text>
    </PressableBase>
  );
}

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
  circle: { ...center, width: 56, height: 56, borderRadius: 28 },
  chosen: { borderRadius: 18 },
});
