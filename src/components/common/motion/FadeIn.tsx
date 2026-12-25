import React from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';
import { useProgress } from '../../../hooks/useProgress';

export function FadeIn({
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
    <Animated.View needsOffscreenAlphaCompositing style={[style, { opacity }]}>
      {children}
    </Animated.View>
  );
}
