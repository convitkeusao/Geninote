import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  View,
} from 'react-native';
import { DriveLogo, Logo } from '../../../components';
import { center, useAppTheme } from '../../../theme';
import { logo } from '../../../theme/colors';

const dots = [logo.left[0], logo.fold[0], logo.right[0]];

/** Google Drive on the left, the app on the right, and the data on its way between them. */
export function DriveToApp({
  size,
  moving,
}: {
  /** The side of the box each logo stands in. */
  size: number;
  /** The grey dots take their colour one after another while the data is being restored. */
  moving: boolean;
}) {
  const { dark, colors } = useAppTheme();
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
        toValue: dots.length + 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    run.start();
    return () => run.stop();
  }, [running, step]);
  // White on a black page, as the card of the sign-in page.
  const place = {
    width: size,
    height: size,
    borderRadius: size / 4,
    backgroundColor: dark ? colors.onSplash : colors.card,
  };
  return (
    <View
      style={s.row}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[s.place, place]}>
        <DriveLogo size={Math.round(size * 0.52)} />
      </View>
      <View style={s.dots}>
        {dots.map((color, i) => (
          <View
            key={color}
            style={[s.dot, { backgroundColor: colors.outline }]}
          >
            {moving && (
              <Animated.View
                style={[
                  s.dot,
                  {
                    backgroundColor: color,
                    // Stays lit until all go out together at the end of a round.
                    opacity: running
                      ? step.interpolate({
                          inputRange: [i, i + 0.5, 3.7, 4],
                          outputRange: [0, 1, 1, 0],
                          extrapolate: 'clamp',
                        })
                      : 1,
                  },
                ]}
              />
            )}
          </View>
        ))}
      </View>
      <View style={[s.place, place]}>
        <Logo size={Math.round(size * 0.63)} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  place: center,
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
