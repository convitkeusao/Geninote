import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import type { AppIcon } from '../icons/icons';
import { useAppTheme } from '../../../theme';
import { Text } from '../text/Text';
import { PressableBase } from './PressableBase';

export function Chip({
  label,
  hint = label,
  on = false,
  icon: Glyph,
  onPress,
}: {
  label: string;
  hint?: string;
  on?: boolean;
  icon?: AppIcon;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const ink = on ? colors.onSelection : colors.onSplash;
  return (
    <PressableBase
      hitSlop={8}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={hint}
      accessibilityState={{ selected: on }}
      style={[
        s.chip,
        !!Glyph && s.chipIcon,
        { borderColor: on ? colors.selection : colors.outline },
        on && { backgroundColor: colors.selection },
      ]}
    >
      <Text
        variant="labelLarge"
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
        style={{ color: ink }}
      >
        {label}
      </Text>
      {Glyph && <Glyph size={20} color={ink} />}
    </PressableBase>
  );
}

export const Chips = ({ children }: { children: React.ReactNode }) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    style={s.chips}
    contentContainerStyle={s.chipsBody}
  >
    {children}
  </ScrollView>
);

const s = StyleSheet.create({
  chips: { flexGrow: 0 },
  chipsBody: { gap: 8, paddingHorizontal: 16, paddingVertical: 8 },
  chip: {
    flexShrink: 0,
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
  },
  chipIcon: { paddingRight: 8 },
});
