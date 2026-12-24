import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { center, spread, useAppTheme } from '../../theme';
import { Button } from '../buttons/Button';
import { IconButton } from '../buttons/IconButton';
import { Tap } from '../buttons/Tap';
import { ChevronLeft, ChevronRight } from '../icons/icons';
import { T } from '../text/T';

// What the date picker and the month picker have in common.

/** The month or year on show, between two arrows. */
export const Stepper = ({
  title,
  unit,
  step,
  last,
}: {
  title: string;
  unit: string;
  step: (by: 1 | -1) => void;
  /** Nothing to choose after this one. */
  last: boolean;
}) => (
  <View style={spread}>
    <IconButton
      icon={ChevronLeft}
      label={unit + ' trước'}
      onPress={() => step(-1)}
    />
    <T bold>{title}</T>
    <IconButton
      icon={ChevronRight}
      label={unit + ' sau'}
      onPress={last ? undefined : () => step(1)}
    />
  </View>
);

/** A day or month: filled when chosen, outlined when it is the present one. */
export function Cell({
  title,
  label,
  selected,
  now,
  off,
  boldNow,
  style,
  onPress,
}: {
  title: string;
  label: string;
  selected: boolean;
  now: boolean;
  /** Cannot be chosen. */
  off: boolean;
  boldNow?: boolean;
  style: ViewStyle;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <Tap
      onPress={off ? undefined : onPress}
      label={label}
      selected={selected}
      onDark={selected}
      style={[
        s.cell,
        style,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected || now ? colors.primary : colors.surface,
        },
      ]}
    >
      <T
        size={16}
        bold={selected || (now && boldNow)}
        color={
          selected
            ? colors.onPrimary
            : off
            ? colors.outlineVariant
            : colors.onSurface
        }
      >
        {title}
      </T>
    </Tap>
  );
}

/** "Bỏ hạn", where a date can be taken away. */
export const ClearButton = ({
  clear,
  close,
}: {
  clear?: () => void;
  close: () => void;
}) =>
  clear ? (
    <Button
      kind="text"
      title="Bỏ hạn"
      onPress={() => {
        close();
        clear();
      }}
    />
  ) : null;

const s = StyleSheet.create({ cell: { ...center, borderWidth: 1 } });
