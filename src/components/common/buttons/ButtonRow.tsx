import React from 'react';
import { StyleSheet, View } from 'react-native';
import { blockGap } from '../../../theme';
import { Button } from './Button';

export function ButtonRow({
  items,
}: {
  items: { title: string; onPress: () => void }[];
}) {
  return (
    <View style={s.row}>
      {items.map((x, i) => (
        <Button
          key={x.title}
          big
          kind={i ? 'outline' : 'strong'}
          title={x.title}
          onPress={x.onPress}
          style={s.button}
        />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: blockGap,
    paddingHorizontal: 16,
    paddingVertical: blockGap / 2,
  },
  button: { flex: 1, minHeight: 52, borderRadius: 26 },
});
