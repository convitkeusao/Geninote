import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useAppTheme } from '../../theme';
import { ListItem } from './ListItem';

/** A small heading and one card of list items: Cá nhân, Dữ liệu and its backups. */
export function LinkGroup({
  title,
  rows,
}: {
  title: string;
  rows: React.ComponentProps<typeof ListItem>[];
}) {
  const { colors } = useAppTheme();
  return (
    <View style={s.links}>
      <Text
        variant="titleSmall"
        style={[s.linksTitle, { color: colors.onSurfaceVariant }]}
      >
        {title}
      </Text>
      <View
        style={[s.linksCard, { backgroundColor: colors.surfaceContainerLow }]}
      >
        {rows.map((row, i) => (
          <ListItem key={row.title + i} {...row} />
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  links: { gap: 16 },
  linksTitle: { paddingTop: 8, paddingLeft: 24 },
  linksCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    paddingVertical: 4,
    overflow: 'hidden',
  },
});
