import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  View,
} from 'react-native';
import { DriveLogo, Logo } from '../../../components';
import { logo } from '../../../theme/colors';

const dots = [logo.left[0], logo.fold[0], logo.right[0]];

/** Google Drive on the left, the app on the right, and the data on its way between them. */
export function DriveToApp({
  size,
  moving,
}: {
  /** The side of the square each logo stands in. */
  size: number;
  /** The dots light up one after another while the data is being restored. */
  moving: boolean;
}) {
  const step = useRef(new Animated.Value(0)).current;
  const [still, setStill] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setStill)
      .catch(() => {});
  }, []);
  const running = moving && !still;
  useEffect(() => {
    if (!running) return;
    step.setValue(0);
    const run = Animated.loop(
      Animated.timing(step, {
        toValue: dots.length,
        duration: 1200,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    run.start();
    return () => run.stop();
  }, [running, step]);
  const place = { width: size, height: size };
  return (
    <View
      style={s.row}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[s.place, place]}>
        <DriveLogo size={Math.round(size * 0.73)} />
      </View>
      <View style={s.dots}>
        {dots.map((color, i) => (
          <Animated.View
            key={color}
            style={[
              s.dot,
              {
                backgroundColor: color,
                opacity: running
                  ? step.interpolate({
                      inputRange: [i, i + 0.5, i + 1],
                      outputRange: [0.25, 1, 0.25],
                      extrapolate: 'clamp',
                    })
                  : 1,
              },
            ]}
          />
        ))}
      </View>
      <View style={[s.place, place]}>
        <Logo size={Math.round(size * 0.88)} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  place: { alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
