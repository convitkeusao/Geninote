import React from 'react';
import { StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { useAppTheme } from '../../theme';

export function GroupTitle({ title }: { title: string }) {
  const { colors } = useAppTheme();
  return (
    <Text
      variant="titleSmall"
      style={[s.heading, { color: colors.onSurfaceVariant }]}
    >
      {title}
    </Text>
  );
}

const s = StyleSheet.create({
  heading: { paddingLeft: 8, paddingTop: 4 },
});
