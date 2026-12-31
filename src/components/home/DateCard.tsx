import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text } from '../common';
import { center, useAppTheme } from '../../theme';
import { fullDate } from '../../utils';
import { lunarText, shortLunar } from '../../utils/lunar';

export function DateCard({ today }: { today: string }) {
  const { colors } = useAppTheme();
  const [year, month, date] = today.split('-').map(Number);
  return (
    <Card>
      <View
        accessible
        accessibilityLabel={fullDate(today) + ', âm lịch ' + lunarText(today)}
        style={s.row}
      >
        <View style={[s.leaf, { backgroundColor: colors.surface }]}>
          <View style={[s.weekday, { backgroundColor: colors.primary }]}>
            <Text
              variant="labelLarge"
              numberOfLines={1}
              maxFontSizeMultiplier={1}
              style={{ color: colors.onPrimary }}
            >
              {fullDate(today).split(',')[0]}
            </Text>
          </View>
          <Text
            variant="displayMedium"
            maxFontSizeMultiplier={1}
            style={[s.date, { color: colors.onSurface }]}
          >
            {date}
          </Text>
        </View>
        <View style={s.words}>
          <Text
            variant="headlineSmall"
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1.15}
            style={{ color: colors.onSplash }}
          >
            {`Tháng ${month}, ${year}`}
          </Text>
          {shortLunar(today).map(line => (
            <Text
              key={line}
              variant="bodyLarge"
              numberOfLines={1}
              maxFontSizeMultiplier={1.15}
              style={{ color: colors.onSplashMuted }}
            >
              {line}
            </Text>
          ))}
        </View>
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  leaf: { width: 88, borderRadius: 20, overflow: 'hidden' },
  weekday: { ...center, height: 28 },
  date: { lineHeight: 56, textAlign: 'center' },
  words: { flex: 1 },
});
