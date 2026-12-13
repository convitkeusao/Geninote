import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { ChevronRight, type AppIcon } from '../icons/icons';
import { useAppTheme } from '../../theme';

/** List item: icon, optional second line and chevron. */
export function ListItem({
  icon,
  title,
  detail,
  chevron = true,
  end,
  onPress,
}: {
  icon: AppIcon;
  title: string;
  detail?: string;
  chevron?: boolean;
  /** In place of the chevron, such as a switch. */
  end?: React.ReactNode;
  onPress?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <TouchableRipple onPress={onPress} accessibilityLabel={title}>
      <View style={[s.row, s.listItem]}>
        {React.createElement(icon, {
          size: 24,
          color: colors.onSurfaceVariant,
        })}
        <View style={s.grow}>
          <Text variant="bodyLarge">{title}</Text>
          {detail ? (
            <Text
              variant="bodySmall"
              style={{ color: colors.onSurfaceVariant }}
            >
              {detail}
            </Text>
          ) : null}
        </View>
        {end ? (
          <View style={s.listEnd}>{end}</View>
        ) : (
          chevron && <ChevronRight size={24} color={colors.onSurfaceVariant} />
        )}
      </View>
    </TouchableRipple>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  // One height for every row, with or without a second line or a switch.
  listItem: {
    minHeight: 60,
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 6,
  },
  // Lines the switch up with the arrows, which have room inside their icon.
  listEnd: { marginRight: 6 },
});
