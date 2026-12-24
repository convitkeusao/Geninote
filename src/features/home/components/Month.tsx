import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Amount, Card, ProgressBar, Text } from '../../../components';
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
  icon: Glyph,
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
          <Glyph size={24} color={colors.onSplash} />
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
          variant="heading"
        />
        <ProgressBar value={part} color={color} />
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: 8, marginHorizontal: 16 },
  tile: { flex: 1, marginHorizontal: 0, paddingVertical: 20 },
  body: { gap: 8 },
  title: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  grow: { flex: 1 },
});
