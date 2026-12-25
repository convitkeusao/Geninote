import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../../theme';

export function ProgressBar({
  value,
  color,
  late,
}: {
  value: number;
  color?: string;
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
