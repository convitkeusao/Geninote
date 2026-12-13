import React from 'react';
import { StyleSheet, View } from 'react-native';
import { IconButton, Text, TouchableRipple } from 'react-native-paper';
import { ChevronLeft, ChevronRight } from '../icons/icons';
import { useAppTheme } from '../../theme';

/** The month in a pill: arrows to the months beside it, a tap to pick one. */
export function MonthBar({
  title,
  pick,
  previous,
  next,
}: {
  title: string;
  pick: () => void;
  previous: () => void;
  /** Left out in the current month: nothing is written down after it. */
  next?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[s.bar, { backgroundColor: colors.surfaceContainerHigh }]}>
      <IconButton
        icon={ChevronLeft}
        size={24}
        style={s.arrow}
        iconColor={colors.onSurface}
        accessibilityLabel="Tháng trước"
        onPress={previous}
      />
      <TouchableRipple
        borderless
        style={s.title}
        accessibilityLabel={'Chọn tháng, ' + title}
        onPress={pick}
      >
        <Text variant="titleMedium">{title}</Text>
      </TouchableRipple>
      <IconButton
        icon={ChevronRight}
        size={24}
        style={s.arrow}
        iconColor={colors.onSurface}
        accessibilityLabel="Tháng sau"
        disabled={!next}
        onPress={next}
      />
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', borderRadius: 24 },
  arrow: { width: 48, height: 48, margin: 0 },
  title: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
