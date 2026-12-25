import React from 'react';
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native';
import { useProgress } from '../../../hooks/useProgress';

export function SlideUp({
  from = 16,
  delay,
  duration = 400,
  still,
  style,
  children,
}: {
  from?: number;
  delay?: number;
  duration?: number;
  still?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const progress = useProgress({ delay, duration });
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [from, 0],
  });
  if (still) return <View style={style}>{children}</View>;
  return (
    <Animated.View
      needsOffscreenAlphaCompositing
      style={[style, { opacity: progress, transform: [{ translateY }] }]}
    >
      {children}
    </Animated.View>
  );
}
