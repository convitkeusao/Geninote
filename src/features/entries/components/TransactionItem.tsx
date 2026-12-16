import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import type { AppIcon } from '../../../components/icons/icons';
import { useAppTheme } from '../../../theme';
import { LeadingIcon } from '../../../components/ui/LeadingIcon';

/** Transaction item: 60dp, income amounts in primary with a plus sign. */
export function TransactionItem({
  icon,
  title,
  detail,
  amount,
  income,
  time,
  onPress,
}: {
  icon: AppIcon;
  title: string;
  detail: string;
  amount: string;
  income: boolean;
  time?: string;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <TouchableRipple
      onPress={onPress}
      accessibilityLabel={[title, detail, amount].join(', ')}
    >
      <View style={s.transaction}>
        <LeadingIcon icon={icon} tone={income ? 'primary' : 'secondary'} />
        <View style={s.grow}>
          <Text variant="bodyLarge" numberOfLines={1}>
            {title}
          </Text>
          <Text
            variant="bodySmall"
            numberOfLines={1}
            style={{ color: colors.onSurfaceVariant }}
          >
            {detail}
          </Text>
        </View>
        <View style={s.trailing}>
          <Text
            variant="labelLarge"
            style={{ color: income ? colors.primary : colors.onSurface }}
          >
            {amount}
          </Text>
          {time ? (
            <Text
              variant="bodySmall"
              style={{ color: colors.onSurfaceVariant }}
            >
              {time}
            </Text>
          ) : null}
        </View>
      </View>
    </TouchableRipple>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  transaction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 60,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  trailing: { alignItems: 'flex-end' },
});
