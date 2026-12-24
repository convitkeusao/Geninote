import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useAppTheme } from '../../theme';

/** The height of a row of chips. */
const CHIPS = 54;

/** All that an empty list says. */
export function EmptyState({
  title,
  chips = false,
}: {
  title: string;
  /** Under a row of chips. */
  chips?: boolean;
}) {
  const { colors } = useAppTheme();
  // At the same height on every page, whatever is above and below the list.
  const top = useWindowDimensions().height * 0.34 - (chips ? CHIPS : 0);
  return (
    <View style={[s.none, { paddingTop: Math.max(24, top) }]}>
      <Text variant="bodyLarge" style={{ color: colors.onSplashMuted }}>
        {title}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  none: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 24 },
});
