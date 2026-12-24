import React from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';
import { useProgress } from '../../hooks/motion';

/** Fades its children in once. */
export function Fade({
  delay,
  style,
  children,
}: {
  delay?: number;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const opacity = useProgress({ delay });
  return (
    <Animated.View
      // Faded as one picture, not piece by piece.
      needsOffscreenAlphaCompositing
      style={[style, { opacity }]}
    >
      {children}
    </Animated.View>
  );
}
