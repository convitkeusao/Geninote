import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

/** Title medium with an optional text button, above each block of a page. */
export function SectionHeader({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={[s.row, s.section]}>
      <Text variant="titleMedium" style={s.grow}>
        {title}
      </Text>
      {action && onPress ? (
        <Button mode="text" onPress={onPress} children={action} />
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  section: {
    gap: 0,
    paddingTop: 24,
    paddingBottom: 4,
    paddingLeft: 16,
    paddingRight: 4,
  },
});
