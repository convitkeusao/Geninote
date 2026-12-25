import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const GAP = 4;

export function RingChart({
  size,
  band,
  label,
  parts,
  children,
}: {
  size: number;
  band: number;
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
      <View style={StyleSheet.absoluteFill}>
        <Svg width={size} height={size}>
          {parts.map(x => {
            const from = start;
            start += x.share * round;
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
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            );
          })}
        </Svg>
      </View>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  ring: { alignItems: 'center', justifyContent: 'center' },
});
