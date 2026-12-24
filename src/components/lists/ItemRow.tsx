import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { rowTitle, useAppTheme } from '../../theme';
import { type Mark, RoundIcon } from '../media/RoundIcon';
import { Amount } from '../text/Amount';

/** One line of a list: an icon, a name and an amount, or a switch. */
export function ItemRow({
  look,
  title,
  detail,
  late,
  amount,
  end,
  line,
  low,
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
  /** Another line follows, with a rule between. */
  line?: boolean;
  /** Less high, where no line has a detail. */
  low?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <TouchableRipple
      onPress={onPress}
      disabled={!onPress}
      accessible={!end}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={
        end ? undefined : [title, detail, amount].filter(Boolean).join(', ')
      }
    >
      <View style={s.row}>
        {look && <RoundIcon {...look} />}
        <View
          style={[
            s.body,
            low && s.low,
            { borderColor: line ? colors.splashLine : 'transparent' },
          ]}
        >
          <View style={s.grow}>
            <Text
              variant="bodyLarge"
              numberOfLines={amount ? 1 : 2}
              style={[rowTitle, { color: colors.onSplash }]}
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
          {!!amount && (
            <Amount text={amount} variant="titleMedium" style={rowTitle} />
          )}
          {end}
        </View>
      </View>
    </TouchableRipple>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 24,
  },
  body: {
    flex: 1,
    minHeight: 68,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
  },
  low: { minHeight: 56, paddingVertical: 4 },
});
