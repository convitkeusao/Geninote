import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useAppTheme } from '../../theme';
import { WindShape } from './WindShape';
import { Bold } from './Bold';

/** What an empty page shows: the shared wind picture, a title, maybe a hint. */
export function EmptyState({
  title,
  hint,
  alone = false,
}: {
  title: string;
  hint?: string;
  /** Without a button below: centred down to the navigation bar. */
  alone?: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[s.empty, alone && s.emptyAlone]}>
      <WindShape />
      <Bold variant="titleLargeBold" children={title} />
      {!!hint && (
        <Text
          variant="bodyLarge"
          style={[s.emptyHint, { color: colors.onSurfaceVariant }]}
        >
          {hint}
        </Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 32,
    paddingVertical: 24,
  },
  // The page leaves 24dp under its content.
  emptyAlone: { marginBottom: -24 },
  emptyHint: { textAlign: 'center' },
});
