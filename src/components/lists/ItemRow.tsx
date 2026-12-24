import React from 'react';
import { StyleSheet, View } from 'react-native';
import { componentSize, useAppTheme } from '../../theme';
import { type Mark, RoundIcon } from '../media/RoundIcon';
import { Amount } from '../text/Amount';
import { Text } from '../text/Text';
import { Press } from '../buttons/Press';

/** One line of a list: an icon, a name and an amount, or a switch. */
export function ItemRow({
  look,
  title,
  detail,
  late,
  amount,
  end,
  onPress,
}: {
  /** Left out where every line would have the same one. */
  look?: Mark;
  title: string;
  /** Left out when the title says it already. */
  detail?: string;
  /** The detail is overdue. */
  late?: boolean;
  amount?: string;
  /** Such as a switch, which screen readers then meet instead of the line. */
  end?: React.ReactNode;
  onPress?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <Press
      onPress={onPress}
      disabled={!onPress}
      accessible={!end}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={
        end ? undefined : [title, detail, amount].filter(Boolean).join(', ')
      }
    >
      <View style={[s.row, !!detail && s.tall]}>
        {look && <RoundIcon {...look} />}
        <View style={s.grow}>
          <Text
            variant="bodyLarge"
            numberOfLines={amount ? 1 : 2}
            style={{ color: colors.onSplash }}
          >
            {title}
          </Text>
          {!!detail && (
            <Text
              variant="bodyMedium"
              numberOfLines={1}
              style={{ color: late ? colors.error : colors.onSplashMuted }}
            >
              {detail}
            </Text>
          )}
        </View>
        {!!amount && <Amount text={amount} variant="labelLarge" />}
        {end}
      </View>
    </Press>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: componentSize.row,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  tall: { minHeight: componentSize.tallRow },
});
