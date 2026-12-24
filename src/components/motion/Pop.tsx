import React from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';
import { between, useProgress } from '../../hooks/motion';

/** Grows, and may turn, into place once; a new key plays it again. */
export function Pop({
  from = 0.8,
  turn = 0,
  duration,
  style,
  children,
}: {
  /** The size at the start, 1 for the full one. */
  from?: number;
  /** Degrees it still has to turn at the start. */
  turn?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const progress = useProgress({ duration });
  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [`${turn}deg`, '0deg'],
  });
  return (
    <Animated.View
      style={[
        style,
        { transform: [{ scale: between(progress, from, 1) }, { rotate }] },
      ]}
    >
      {children}
    </Animated.View>
  );
}
