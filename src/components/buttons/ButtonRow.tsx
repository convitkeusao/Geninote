import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from './Button';

/** Outlined buttons side by side, as wide as the page. */
export function ButtonRow({
  items,
}: {
  items: { title: string; onPress: () => void }[];
}) {
  return (
    <View style={s.row}>
      {items.map(x => (
        <Button
          key={x.title}
          kind="outline"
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
    gap: 12,
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  button: { flex: 1 },
});
