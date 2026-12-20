import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, View } from 'react-native';
import type { AppIcon } from '../../../components/icons/icons';
import { Shape, type ShapeName } from '../../../components/ui/shapes';
import { useAppTheme } from '../../../theme';

/**
 * Entrance, played once when the page opens: the shape springs up from small
 * while turning a little, then the icon pops in. Shown at rest when the user
 * asks Android to remove animations.
 */
function useEntrance(delay = 0) {
  const shape = useRef(new Animated.Value(0)).current;
  const icon = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const spring = (value: Animated.Value, wait: number, friction: number) =>
      Animated.spring(value, {
        toValue: 1,
        delay: wait,
        friction,
        tension: 60,
        useNativeDriver: true,
      });
    const show = Animated.parallel([
      spring(shape, delay, 5),
      spring(icon, delay + 250, 4),
    ]);
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then(reduce => {
        if (!live) return;
        if (reduce) {
          shape.setValue(1);
          icon.setValue(1);
        } else show.start();
      });
    return () => {
      live = false;
      show.stop();
    };
  }, [shape, icon, delay]);
  return {
    shape: {
      transform: [
        {
          scale: shape.interpolate({
            inputRange: [0, 1],
            outputRange: [0.4, 1],
          }),
        },
        {
          rotate: shape.interpolate({
            inputRange: [0, 1],
            outputRange: ['-90deg', '0deg'],
          }),
        },
      ],
    },
    icon: {
      opacity: icon.interpolate({
        inputRange: [0, 0.4],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      }),
      transform: [{ scale: icon }],
    },
  };
}

export type Tone = 'primary' | 'secondary' | 'tertiary';

/** An M3 Expressive shape in a container colour with an icon in the middle. */
export function Block({
  shape,
  size,
  icon: Glyph,
  iconSize,
  tone,
  turn = '0deg',
  delay,
}: {
  shape: ShapeName;
  size: number;
  icon: AppIcon;
  iconSize: number;
  tone: Tone;
  /** How far the shape itself is turned; the icon stays upright. */
  turn?: string;
  delay?: number;
}) {
  const { colors } = useAppTheme();
  const move = useEntrance(delay);
  const [fill, ink] = {
    primary: [colors.primaryContainer, colors.onPrimaryContainer],
    secondary: [colors.secondaryContainer, colors.onSecondaryContainer],
    tertiary: [colors.tertiaryContainer, colors.onTertiaryContainer],
  }[tone];
  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={move.shape}>
        <View style={{ transform: [{ rotate: turn }] }}>
          <Shape name={shape} size={size} color={fill} />
        </View>
      </Animated.View>
      <Animated.View style={[s.middle, move.icon]}>
        <Glyph size={iconSize} color={ink} />
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  middle: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
