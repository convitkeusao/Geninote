import React from 'react';
import { StyleSheet, View } from 'react-native';
import { componentSize, useAppTheme } from '../../theme';
import { ProgressBar } from './ProgressBar';
import type { Look } from '../media/looks';
import { RoundIcon } from '../media/RoundIcon';
import { Amount } from '../text/Amount';
import { Text } from '../text/Text';
import { Press } from '../buttons/Press';

/** One line of a list with a bar: a budget, a category of the report or a goal. */
export function MeterRow({
  look,
  title,
  value,
  part,
  share,
  detail,
  late,
  onPress,
}: {
  look: Look;
  title: string;
  /** At the end of the title's line. */
  value: string;
  /** How full the bar is, 0–1. */
  part: number;
  /** At the end of the bar's line. */
  share?: string;
  /** Under the bar. */
  detail?: string;
  /** Over the limit, or overdue. */
  late?: boolean;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const over = late && !detail;
  const red = { color: colors.error };
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[title, share, value, detail]
        .filter(Boolean)
        .join(', ')}
    >
      <View style={s.row}>
        <RoundIcon {...look} />
        <View style={s.body}>
          <View style={s.line}>
            <Text
              variant="bodyLarge"
              numberOfLines={1}
              style={[s.name, { color: colors.onSplash }]}
            >
              {title}
            </Text>
            <Amount text={value} late={over} variant="labelLarge" />
          </View>
          <View style={s.line}>
            <View style={s.name}>
              <ProgressBar value={part} color={look.fill} late={over} />
            </View>
            {!!share && (
              <Text
                variant="bodyMedium"
                style={[s.share, { color: colors.onSplashMuted }]}
              >
                {share}
              </Text>
            )}
          </View>
          {!!detail && (
            <Text
              variant="bodyMedium"
              numberOfLines={1}
              style={late ? red : { color: colors.onSplashMuted }}
            >
              {detail}
            </Text>
          )}
        </View>
      </View>
    </Press>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
  },
  body: {
    flex: 1,
    minHeight: componentSize.tallRow,
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
  },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flex: 1 },
  share: { minWidth: 36, textAlign: 'right' },
});
