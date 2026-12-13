import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import type { AppIcon } from '../icons/icons';
import { useAppTheme } from '../../theme';

export function HistoryRow({
  icon,
  title,
  date,
  amount,
  color,
  onPress,
}: {
  icon?: AppIcon;
  title: string;
  date?: string;
  amount: string;
  color?: string;
  onPress?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <TouchableRipple
      onPress={onPress}
      accessibilityLabel={[title, date, amount].filter(Boolean).join(', ')}
    >
      <View style={s.person}>
        {icon &&
          React.createElement(icon, {
            size: 22,
            color: colors.onSurfaceVariant,
          })}
        <View style={s.grow}>
          <Text variant="bodyLarge" numberOfLines={1}>
            {title}
          </Text>
          {!!date && (
            <Text
              variant="bodySmall"
              style={{ color: colors.onSurfaceVariant }}
            >
              {date}
            </Text>
          )}
        </View>
        <Text variant="labelLarge" style={{ color: color ?? colors.onSurface }}>
          {amount}
        </Text>
      </View>
    </TouchableRipple>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  person: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
});
