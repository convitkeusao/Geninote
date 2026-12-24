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
          big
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
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  button: { flex: 1, minHeight: 52, borderRadius: 26 },
});
