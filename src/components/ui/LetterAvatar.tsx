import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useAppTheme } from '../../theme';

/** A 40dp circle with one letter, for people and the account. */
export function LetterAvatar({
  name,
  tone = 'secondary',
}: {
  name: string;
  /** Primary for money coming in, error for a debt that is overdue. */
  tone?: 'primary' | 'secondary' | 'error';
}) {
  const { colors } = useAppTheme();
  const [fill, ink] = {
    primary: [colors.primaryContainer, colors.onPrimaryContainer],
    secondary: [colors.secondaryContainer, colors.onSecondaryContainer],
    error: [colors.errorContainer, colors.onErrorContainer],
  }[tone];
  return (
    <View style={[s.leading, { backgroundColor: fill }]}>
      <Text variant="titleMedium" style={{ color: ink }}>
        {name.trim().split(/\s+/).pop()?.charAt(0).toUpperCase() || '?'}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  leading: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
