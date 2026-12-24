import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../theme';

/** A thin round bar in one colour. The words beside it say the same, so nothing stops on it. */
export function ProgressBar({
  value,
  color,
  late,
}: {
  /** 0–1; more is a full bar. */
  value: number;
  /** Without one it is as the text. */
  color?: string;
  /** Over the limit. */
  late?: boolean;
}) {
  const { colors } = useAppTheme();
  const part = Math.max(0, Math.min(1, value));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(part * 100) }}
      style={[s.bar, s.track, { backgroundColor: colors.track }]}
    >
      {part > 0 && (
        <View
          style={[
            s.bar,
            {
              minWidth: 8,
              width: `${part * 100}%`,
              backgroundColor: late ? colors.error : color ?? colors.onSplash,
            },
          ]}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  bar: { height: 8, borderRadius: 4 },
  track: { overflow: 'hidden' },
});
