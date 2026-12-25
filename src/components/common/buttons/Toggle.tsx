import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useAppTheme, center } from '../../../theme';
import { Check } from '../icons/icons';
import { PressableBase } from './PressableBase';

export function Toggle({
  value,
  onValueChange,
  label,
}: {
  value: boolean;
  onValueChange: () => void;
  label: string;
}) {
  const { colors } = useAppTheme();
  return (
    <PressableBase
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={onValueChange}
      style={s.toggle}
    >
      <View
        style={[
          s.track,
          value
            ? { backgroundColor: colors.primary, borderColor: colors.primary }
            : { borderColor: colors.onSplashMuted },
        ]}
      >
        <View
          style={[
            s.knob,
            value
              ? [s.on, { backgroundColor: colors.onPrimary }]
              : { backgroundColor: colors.onSplashMuted },
          ]}
        >
          {value && <Check size={16} color={colors.primary} />}
        </View>
      </View>
    </PressableBase>
  );
}

const s = StyleSheet.create({
  toggle: { ...center, minWidth: 52, minHeight: 48 },
  track: {
    width: 52,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  knob: { width: 16, height: 16, borderRadius: 8 },
  on: {
    ...center,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignSelf: 'flex-end',
    marginRight: -4,
  },
});
