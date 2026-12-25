import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';

let still = false;
AccessibilityInfo.isReduceMotionEnabled?.()
  ?.then(value => {
    still = value;
  })
  .catch(() => {});

export function useProgress({
  duration = 180,
  delay = 0,
}: { duration?: number; delay?: number } = {}) {
  const [value] = useState(() => new Animated.Value(still ? 1 : 0));
  useEffect(() => {
    if (still) return;
    const animation = Animated.timing(value, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return value;
}
