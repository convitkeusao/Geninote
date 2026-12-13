import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { ChevronRight, type AppIcon } from '../icons/icons';
import { useAppTheme } from '../../theme';

/** One line of the details: an icon, a text and what is at the end. */
export function DetailRow({
  icon,
  text,
  color,
  end,
  onPress,
}: {
  icon: AppIcon;
  text: string;
  color?: string;
  end?: React.ReactNode;
  onPress?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <TouchableRipple
      onPress={onPress}
      accessible={!!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={text}
    >
      <View style={s.detail}>
        {React.createElement(icon, {
          size: 22,
          color: colors.onSurfaceVariant,
        })}
        <Text
          variant="bodyLarge"
          style={[s.grow, { color: color ?? colors.onSurface }]}
        >
          {text}
        </Text>
        {end ?? <ChevronRight size={22} color={colors.onSurfaceVariant} />}
      </View>
    </TouchableRipple>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  detail: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 10,
  },
});
