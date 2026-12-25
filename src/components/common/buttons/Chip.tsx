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
  const ink = on ? colors.splash : colors.onSplash;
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
        { borderColor: on ? colors.onSplash : colors.outline },
        on && { backgroundColor: colors.onSplash },
      ]}
    >
      <Text
        variant="labelLarge"
        textBreakStrategy="simple"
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
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  chipIcon: { paddingRight: 8 },
});
