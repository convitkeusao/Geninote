import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Pop } from '../motion/Pop';

/** Between two parts. */
const GAP = 4;

/** A ring with a coloured part for each share, and words in the middle. */
export function Ring({
  size,
  band,
  label,
  parts,
  children,
}: {
  size: number;
  /** How thick it is. */
  band: number;
  /** For screen readers. */
  label: string;
  parts: { key: string; share: number; color: string }[];
  children: React.ReactNode;
}) {
  const radius = (size - band) / 2;
  const round = 2 * Math.PI * radius;
  const gap = parts.length > 1 ? GAP : 0;
  let start = 0;
  return (
    <View
      style={[
        s.ring,
        { width: size, height: size, paddingHorizontal: band + 6 },
      ]}
      accessible
      accessibilityLabel={label}
    >
      <Pop
        from={0.85}
        turn={-90}
        duration={500}
        style={StyleSheet.absoluteFill}
      >
        <Svg width={size} height={size}>
          {parts.map(x => {
            const from = start;
            start += x.share * round;
            // The smallest part is still a thin line.
            const long = Math.max(2, x.share * round - gap);
            return (
              <Circle
                key={x.key}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={x.color}
                strokeWidth={band}
                strokeDasharray={[long, round - long]}
                strokeDashoffset={-from}
                // From the top, clockwise.
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            );
          })}
        </Svg>
      </Pop>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  ring: { alignItems: 'center', justifyContent: 'center' },
});
