import { useEffect, useMemo } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';

let still = false;
AccessibilityInfo.isReduceMotionEnabled?.()
  ?.then(value => {
    still = value;
  })
  .catch(() => {});

/**
 * Runs from 0 to 1 once, and again only when "id" changes. Drawn by Android itself, so it
 * stays smooth while a page loads. Stays at 1 when animations are turned off on the phone.
 */
export function useProgress({
  id,
  duration = 220,
  delay = 0,
}: { id?: string | number; duration?: number; delay?: number } = {}) {
  // A new value, not a reset one: the first frame is already at the start.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(() => new Animated.Value(still ? 1 : 0), [id]);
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
    // Another length does not play it again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return value;
}
/** From "from" to "to" along a progress. */
export const between = (value: Animated.Value, from: number, to: number) =>
  value.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
