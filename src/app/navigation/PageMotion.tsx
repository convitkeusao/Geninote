import React, { useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { between, useProgress } from '../../hooks/motion';

/**
 * A page comes in from the right when going deeper and from the left when going back.
 * Pages at the same depth only fade. The page itself is not made anew.
 */
export default function PageMotion({
  id,
  depth = 0,
  children,
}: {
  id: string | number;
  depth?: number;
  children: React.ReactNode;
}) {
  const last = useRef({ id, depth, from: 0 });
  if (last.current.id !== id)
    last.current = {
      id,
      depth,
      from: Math.sign(depth - last.current.depth) * 32,
    };
  const progress = useProgress({ id });
  return (
    <Animated.View
      // Faded as one picture; piece by piece, shadows would show through.
      needsOffscreenAlphaCompositing
      style={[
        s.page,
        {
          opacity: progress,
          transform: [{ translateX: between(progress, last.current.from, 0) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
const s = StyleSheet.create({ page: { flex: 1 } });
