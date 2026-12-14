import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import type { AppIcon } from '../icons/icons';
import { expense, income, labels } from '../../domain/domain';
import { Shape } from './shapes';
import { categoryIcons } from './categoryIcons';
import { useAppTheme } from '../../theme';
import { Heading } from './formRows';

/** The Figma tiles say "Khác" for both "Chi khác" and "Thu khác". */
export const shortLabel = (key: string) =>
  key.startsWith('other_') ? 'Khác' : labels[key];

/** Category: a circle that becomes a filled cookie when picked. */
function Tile({
  icon: Glyph,
  label,
  on,
  off,
  onPress,
}: {
  icon: AppIcon;
  label: string;
  on: boolean;
  /** Shown faint and cannot be picked. */
  off?: boolean;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <TouchableRipple
      borderless
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: on, disabled: off }}
      accessibilityLabel={label}
      disabled={off}
      style={[s.tile, off && s.off]}
    >
      <View style={s.tileBody}>
        <View style={s.tileShape}>
          {/* Its own view: Android loses the round corners of one that only
              gets its colour later. */}
          {on ? (
            <View key="on" style={StyleSheet.absoluteFill}>
              <Shape name="Cookie" size={52} color={colors.primary} />
            </View>
          ) : (
            <View
              key="off"
              style={[
                StyleSheet.absoluteFill,
                s.circle,
                { backgroundColor: colors.secondaryContainer },
              ]}
            />
          )}
          <Glyph
            size={on ? 26 : 24}
            color={on ? colors.onPrimary : colors.onSecondaryContainer}
          />
        </View>
        <Text
          variant="labelMedium"
          numberOfLines={1}
          style={{ color: on ? colors.onSurface : colors.onSurfaceVariant }}
        >
          {label}
        </Text>
      </View>
    </TouchableRipple>
  );
}
// The eight categories the Figma frame shows before "Xem tất cả".
export const common = [
  'food',
  'transport',
  'shopping',
  'utilities',
  'housing',
  'entertainment',
  'health',
  'other_expense',
];

/** "Danh mục": the common categories, or all of them after "Xem tất cả". */
export function CategoryPicker({
  kind,
  value,
  set,
  taken,
}: {
  kind: 'expense' | 'income';
  value?: string;
  set: (category: string) => void;
  /** Categories that cannot be picked. */
  taken?: Set<string>;
}) {
  const [all, setAll] = useState(false);
  const spending = kind === 'expense';
  // One picked outside the common ones takes the last place of the short list.
  const list =
    !spending || all
      ? Object.keys(spending ? expense : income)
      : !value || common.includes(value)
      ? common
      : [...common.slice(0, -1), value];
  const lines = Array.from({ length: Math.ceil(list.length / 4) }, (_, i) =>
    Array.from({ length: 4 }, (__, j) => list[i * 4 + j]),
  );
  return (
    <View style={s.section}>
      <Heading
        title="Danh mục"
        action={spending ? (all ? 'Thu gọn' : 'Xem tất cả') : undefined}
        onPress={() => setAll(!all)}
      />
      {lines.map((line, i) => (
        <View key={i} style={s.tiles}>
          {line.map((key, j) =>
            key ? (
              <Tile
                key={key}
                icon={categoryIcons[key]}
                label={shortLabel(key)}
                on={value === key}
                off={taken?.has(key)}
                onPress={() => set(key)}
              />
            ) : (
              <View key={j} style={s.tile} />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  section: { gap: 12 },
  tiles: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, borderRadius: 16 },
  tileBody: { alignItems: 'center', gap: 6, paddingVertical: 4 },
  off: { opacity: 0.38 },
  circle: { borderRadius: 26 },
  tileShape: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
