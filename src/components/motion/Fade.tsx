import React from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';
import { useProgress } from '../../hooks/motion';

/** Fades its children in once, and again when "id" changes. The children are not made anew. */
export function Fade({
  id,
  style,
  children,
}: {
  id?: string | number;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const opacity = useProgress({ id });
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
