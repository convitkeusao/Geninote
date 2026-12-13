import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { AppIcon } from '../icons/icons';
import { useAppTheme } from '../../theme';

/** The round 40dp icon at the start of list rows. */
export function LeadingIcon({
  icon,
  tone = 'secondary',
}: {
  icon: AppIcon;
  tone?: 'primary' | 'secondary';
}) {
  const { colors } = useAppTheme();
  const [ground, ink] = {
    primary: [colors.primaryContainer, colors.onPrimaryContainer],
    secondary: [colors.secondaryContainer, colors.onSecondaryContainer],
  }[tone];
  return (
    <View style={[s.leading, { backgroundColor: ground }]}>
      {React.createElement(icon, {
        size: 20,
        color: ink,
      })}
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
