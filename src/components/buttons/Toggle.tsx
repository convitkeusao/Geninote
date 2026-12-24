import React, { useEffect, useRef } from 'react';
import { Animated, View, Pressable, StyleSheet } from 'react-native';
import { between } from '../../hooks/motion';
import { useAppTheme, center } from '../../theme';
import { Check } from '../icons/icons';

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
  const [track, knob, off, offKnob] = [
    colors.onSplash,
    colors.splash,
    colors.splashLine,
    colors.onSplashMuted,
  ];
  // The knob starts where it belongs and only slides when it is switched.
  const at = useRef(new Animated.Value(value ? 1 : 0)).current;
  useEffect(() => {
    const slide = Animated.timing(at, {
      toValue: value ? 1 : 0,
      duration: 160,
      useNativeDriver: true,
    });
    slide.start();
    return () => slide.stop();
  }, [at, value]);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={onValueChange}
      android_ripple={{
        color: colors.onSplash + '1F',
        borderless: true,
        radius: 28,
      }}
      style={s.toggle}
    >
      <View
        style={[
          s.track,
          {
            backgroundColor: value ? track : off,
          },
        ]}
      >
        <Animated.View
          style={[
            s.knob,
            {
              backgroundColor: value ? knob : offKnob,
              transform: [
                { translateX: between(at, 0, 20) },
                { scale: between(at, 2 / 3, 1) },
              ],
            },
          ]}
        >
          {value && <Check size={16} color={track} />}
        </Animated.View>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  // Outside the text flow, so choosing never moves a label.
  toggle: { ...center, minWidth: 52, minHeight: 48 },
  track: {
    width: 52,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  // 24dp when on; off, it is drawn at two thirds of that: 16dp.
  knob: {
    ...center,
    width: 24,
    height: 24,
    borderRadius: 12,
  },
});
