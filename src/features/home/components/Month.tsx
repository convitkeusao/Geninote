import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { Amount, Card, ProgressBar, RoundIcon } from '../../../components';
import {
  type AppIcon,
  ArrowDown,
  ArrowUp,
} from '../../../components/icons/icons';
import { money } from '../../../domain/domain';
import { useAppTheme } from '../../../theme';
import { tones } from '../../../theme/colors';

/** What is spent and what came in this month, side by side; both bars have the same scale. */
export function Month({
  income,
  expense,
  openIncome,
  openExpense,
}: {
  income: number;
  expense: number;
  openIncome: () => void;
  openExpense: () => void;
}) {
  const most = Math.max(income, expense) || 1;
  return (
    <View style={s.tiles}>
      <Tile
        title="Đã chi"
        icon={ArrowUp}
        value={expense}
        part={expense / most}
        color={tones.yellow.fill}
        open={openExpense}
      />
      <Tile
        title="Đã thu"
        icon={ArrowDown}
        value={income}
        part={income / most}
        color={tones.green.fill}
        open={openIncome}
      />
    </View>
  );
}

function Tile({
  title,
  icon,
  value,
  part,
  color,
  open,
}: {
  title: string;
  icon: AppIcon;
  value: number;
  part: number;
  color: string;
  open: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <Card label={title + ', ' + money(value)} onPress={open} style={s.tile}>
      <View style={s.body}>
        <View style={s.title}>
          <RoundIcon icon={icon} size={36} glyph={20} />
          <Text
            variant="bodyMedium"
            numberOfLines={1}
            maxFontSizeMultiplier={1.15}
            style={[s.grow, { color: colors.onSplashMuted }]}
          >
            {title}
          </Text>
        </View>
        <Amount
          text={money(value)}
          adjustsFontSizeToFit
          maxFontSizeMultiplier={1.15}
          style={s.value}
        />
        <ProgressBar value={part} color={color} height={6} />
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: 12, marginHorizontal: 24 },
  tile: { flex: 1, marginHorizontal: 0, borderRadius: 28 },
  body: { gap: 8, marginVertical: -4 },
  title: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  grow: { flex: 1 },
  value: { fontSize: 21, lineHeight: 28, fontFamily: 'sans-serif-medium' },
});
