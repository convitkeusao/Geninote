import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useAppTheme, componentSize } from '../../theme';
import type { Child } from './T';

/** Rows on one rounded card, as on the pages. */
export function ListGroup({ children }: Child) {
  const { colors } = useAppTheme();
  return (
    <View style={[s.group, { backgroundColor: colors.surfaceContainerLow }]}>
      {React.Children.map(children, child => (
        <View style={s.segment}>{child}</View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  group: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
  segment: {
    minHeight: componentSize.row,
    justifyContent: 'center',
    paddingHorizontal: 16,
    overflow: 'hidden',
  },
});
