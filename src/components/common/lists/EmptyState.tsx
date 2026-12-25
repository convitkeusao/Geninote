import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useAppTheme } from '../../../theme';
import { Text } from '../text/Text';

const CHIPS = 48;

export function EmptyState({
  title,
  chips = false,
}: {
  title: string;
  chips?: boolean;
}) {
  const { colors } = useAppTheme();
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
  none: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 16 },
});
