import React from 'react';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { logo } from '../../theme/colors';

const band = { strokeWidth: 15, strokeLinecap: 'round' } as const;

/** The app's logo; res/drawable/logo.xml draws the same for Android. */
export function Logo({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="22 22 64 64" fill="none">
      <Path d="M37 35V73" stroke="url(#logoLeft)" {...band} />
      <Path d="M37 35L71 73" stroke="url(#logoFold)" {...band} />
      <Path d="M71 35V73" stroke="url(#logoRight)" {...band} />
      <Defs>
        {(
          [
            ['logoLeft', logo.left, 37, 30, 37, 80],
            ['logoFold', logo.fold, 37, 34, 71, 74],
            ['logoRight', logo.right, 71, 30, 71, 80],
          ] as const
        ).map(([id, colors, x1, y1, x2, y2]) => (
          <LinearGradient
            key={id}
            id={id}
            gradientUnits="userSpaceOnUse"
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
          >
            <Stop offset="0" stopColor={colors[0]} />
            <Stop offset="0.4" stopColor={colors[1]} />
            <Stop offset="1" stopColor={colors[2]} />
          </LinearGradient>
        ))}
      </Defs>
    </Svg>
  );
}
