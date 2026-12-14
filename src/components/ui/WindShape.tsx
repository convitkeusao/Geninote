import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Wind } from '../icons/icons';
import { useAppTheme } from '../../theme';
import { Shape } from './shapes';

/** The one picture for "nothing here": every empty page and card shows this. */
export function WindShape({ size = 128 }: { size?: number }) {
  const { colors } = useAppTheme();
  return (
    <View>
      <Shape name="Cookie" size={size} color={colors.secondaryContainer} />
      <View style={s.icon}>
        <Wind size={size * 0.4} color={colors.onSecondaryContainer} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  icon: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
