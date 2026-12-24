import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import type { AppIcon } from '../icons/icons';
import { useAppTheme } from '../../theme';
import { Text } from '../text/Text';
import { Press } from './Press';

/** Outlined; when it is on, black, or white on a black page. */
export function Chip({
  label,
  hint = label,
  on = false,
  icon: Glyph,
  onPress,
}: {
  label: string;
  /** For screen readers, when the label alone says too little. */
  hint?: string;
  on?: boolean;
  icon?: AppIcon;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const ink = on ? colors.splash : colors.onSplash;
  return (
    <Press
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
    </Press>
  );
}

/** The chips under a header, in a row that scrolls when it is too long. */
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
