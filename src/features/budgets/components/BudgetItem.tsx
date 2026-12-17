import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import type { AppIcon } from '../../../components/icons/icons';
import { useAppTheme } from '../../../theme';
import { LeadingIcon } from '../../../components/ui/LeadingIcon';
import { ProgressLinear } from '../../../components/ui/ProgressLinear';

/** Budget item: category, spent of limit, what is left and the bar. */
export function BudgetItem({
  icon,
  title,
  spent,
  left,
  ratio,
  onPress,
}: {
  icon: AppIcon;
  title: string;
  /** "3.240.000 / 4.000.000 đ" */
  spent: string;
  /** "Còn 760.000 đ" or "Vượt 150.000 đ" */
  left: string;
  ratio: number;
  onPress?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <TouchableRipple onPress={onPress} accessibilityLabel={title + ', ' + left}>
      <View style={s.budget}>
        <LeadingIcon icon={icon} />
        <View style={[s.grow, s.budgetBody]}>
          <View style={s.line}>
            <Text variant="bodyLarge" style={s.grow} numberOfLines={1}>
              {title}
            </Text>
            <Text
              variant="labelLarge"
              style={{ color: ratio > 1 ? colors.error : colors.onSurface }}
            >
              {left}
            </Text>
          </View>
          <ProgressLinear value={ratio} />
          <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
            {spent}
          </Text>
        </View>
      </View>
    </TouchableRipple>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  budget: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  budgetBody: { gap: 6 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
