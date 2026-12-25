import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { center, spread, useAppTheme } from '../../../theme';
import { Button } from '../buttons/Button';
import { IconButton } from '../buttons/IconButton';
import { PressableBox } from '../buttons/PressableBox';
import { ChevronLeft, ChevronRight } from '../icons/icons';
import { DialogText } from '../text/DialogText';

export const Stepper = ({
  title,
  unit,
  step,
  last,
}: {
  title: string;
  unit: string;
  step: (by: 1 | -1) => void;
  last: boolean;
}) => (
  <View style={spread}>
    <IconButton
      icon={ChevronLeft}
      label={unit + ' trước'}
      onPress={() => step(-1)}
    />
    <DialogText bold>{title}</DialogText>
    <IconButton
      icon={ChevronRight}
      label={unit + ' sau'}
      onPress={last ? undefined : () => step(1)}
    />
  </View>
);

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
  off: boolean;
  boldNow?: boolean;
  style: ViewStyle;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <PressableBox
      onPress={off ? undefined : onPress}
      label={label}
      selected={selected}
      style={[
        s.cell,
        style,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected || now ? colors.primary : colors.surface,
        },
      ]}
    >
      <DialogText
        size={16}
        bold={selected || (now && boldNow)}
        color={
          selected ? colors.onPrimary : off ? colors.outline : colors.onSurface
        }
      >
        {title}
      </DialogText>
    </PressableBox>
  );
}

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
