import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useProgress } from '../../hooks/motion';
import { useAppTheme } from '../../theme';

/** Progress / Linear: 8dp bars with the 4dp gap of M3 Expressive. Fills up once. */
export function ProgressLinear({
  value,
  tone,
}: {
  /** 0–1. */
  value: number;
  /** By default: normal below 80%, near at 80–99%, over from 100%. */
  tone?: 'normal' | 'near' | 'over';
}) {
  const { colors } = useAppTheme();
  const state =
    tone ?? (value >= 1 ? 'over' : value >= 0.8 ? 'near' : 'normal');
  const [active, track] = {
    normal: [colors.primary, colors.secondaryContainer],
    near: [colors.warning, colors.warningContainer],
    over: [colors.error, colors.errorContainer],
  }[state];
  const filled = useProgress({ duration: 500 });
  const part = Math.max(0, Math.min(1, value));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(part * 100) }}
      style={s.progress}
    >
      {part > 0 && (
        <Animated.View
          style={[
            s.bar,
            s.fill,
            {
              flex: part,
              backgroundColor: active,
              transform: [{ scaleX: filled }],
            },
          ]}
        />
      )}
      {part < 1 && (
        <View style={[s.bar, { flex: 1 - part, backgroundColor: track }]} />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  progress: { flexDirection: 'row', gap: 4, height: 8 },
  bar: { height: 8, borderRadius: 4 },
  fill: { transformOrigin: 'left' },
});
