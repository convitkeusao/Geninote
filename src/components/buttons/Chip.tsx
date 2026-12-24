import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { type AppIcon, Check } from '../icons/icons';
import { useAppTheme } from '../../theme';
import { shade } from '../../theme/colors';

/** Raised; when it is on, ticked and black, or white on a black page. */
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
    <TouchableRipple
      borderless
      hitSlop={6}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={hint}
      accessibilityState={{ selected: on }}
      style={[
        s.chip,
        {
          backgroundColor: on ? colors.onSplash : colors.raised,
          ...shade,
        },
      ]}
    >
      <View style={[s.chipBody, !!Glyph && s.chipIcon, on && s.chipOn]}>
        {on && <Check size={18} color={ink} />}
        <Text
          variant="labelLarge"
          textBreakStrategy="simple"
          style={{ color: ink }}
        >
          {label}
        </Text>
        {Glyph && <Glyph size={20} color={ink} />}
      </View>
    </TouchableRipple>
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
  chipsBody: { gap: 8, paddingHorizontal: 24, paddingVertical: 8 },
  chip: { minHeight: 38, borderRadius: 12 },
  chipBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 16,
  },
  chipIcon: { paddingRight: 10 },
  chipOn: { gap: 8, paddingLeft: 10 },
});
