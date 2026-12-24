import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useProgress } from '../../hooks/motion';
import { useAppTheme } from '../../theme';

/** A thin round bar in one colour. Fills up once. */
export function ProgressBar({
  value,
  color,
  late,
  height = 8,
}: {
  /** 0–1; more is a full bar. */
  value: number;
  /** Without one it is as the text. */
  color?: string;
  /** Over the limit. */
  late?: boolean;
  height?: number;
}) {
  const { colors } = useAppTheme();
  const filled = useProgress({ duration: 500 });
  const part = Math.max(0, Math.min(1, value));
  const round = { height, borderRadius: height / 2 };
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(part * 100) }}
      style={[s.track, round, { backgroundColor: colors.splashLine }]}
    >
      {part > 0 && (
        <Animated.View
          style={[
            s.fill,
            round,
            {
              minWidth: height,
              width: `${part * 100}%`,
              backgroundColor: late ? colors.error : color ?? colors.onSplash,
              transform: [{ scaleX: filled }],
            },
          ]}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  track: { overflow: 'hidden' },
  fill: { transformOrigin: 'left' },
});
