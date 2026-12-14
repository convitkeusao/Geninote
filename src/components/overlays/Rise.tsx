import React from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';
import { between, useProgress } from '../../hooks/motion';

/** Fades children in while they travel a short distance. Respects reduced motion. */
export default function Rise({
  from,
  delay,
  style,
  children,
}: {
  /** Start offset in px: positive comes from below, negative from above. */
  from: number;
  delay?: number;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const progress = useProgress({ delay });
  return (
    <Animated.View
      // Faded as one picture; piece by piece, shadows would show through.
      needsOffscreenAlphaCompositing
      style={[
        style,
        {
          opacity: progress,
          transform: [{ translateY: between(progress, from, 0) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
