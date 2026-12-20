import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import {
  ArrowLeftRight,
  Bell,
  ChartColumn,
  Donut,
  Handshake,
  LockKeyhole,
  Mic,
  PhotoCamera,
  Savings,
  type AppIcon,
} from '../../../components/icons/icons';
import type { ShapeName } from '../../../components/ui/shapes';
import { type Tone, Block } from './Block';

// 00b: nine blocks on a 5 × 5 diamond grid, 66.47dp apart, in a 390dp square.
const GRID = 390;
const blocks: [number, number, ShapeName, AppIcon, Tone][] = [
  [0, 2, 'Cookie', Savings, 'primary'],
  [1, 1, 'Clover', Mic, 'tertiary'],
  [2, 0, 'Sunny', Handshake, 'secondary'],
  [1, 3, 'Cookie', Donut, 'tertiary'],
  [2, 2, 'Clover', LockKeyhole, 'secondary'],
  [3, 1, 'Sunny', ChartColumn, 'primary'],
  [2, 4, 'Cookie', PhotoCamera, 'secondary'],
  [3, 3, 'Clover', Bell, 'primary'],
  [4, 2, 'Sunny', ArrowLeftRight, 'tertiary'],
];

export function FeatureGrid() {
  const { width } = useWindowDimensions();
  const scale = Math.min(1, width / GRID);
  return (
    <View style={{ width: GRID * scale, height: GRID * scale }}>
      {blocks.map(([x, y, shape, icon, tone]) => (
        <View
          key={x + '-' + y}
          style={[
            s.block,
            {
              left: (21.06 + x * 66.47) * scale,
              top: (21.06 + y * 66.47) * scale,
            },
          ]}
        >
          <Block
            shape={shape}
            size={82 * scale}
            icon={icon}
            iconSize={36 * scale}
            tone={tone}
            turn="-45deg"
            delay={(x + y) * 40}
          />
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  block: { position: 'absolute' },
});
