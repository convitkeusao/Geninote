import React from 'react';
import { View, StyleSheet } from 'react-native';
import {
  useAppTheme,
  center,
  row,
  shape,
  componentSize,
  typeScale,
} from '../../theme';
import { Check, Trash } from '../icons/icons';
import { T } from './T';
import { Tap } from './Tap';

/* ---------- Actions ---------- */

export function Button({
  title,
  on,
  soft = false,
  danger = false,
  solid = false,
}: {
  title: string;
  on?: () => void;
  soft?: boolean;
  danger?: boolean;
  /** With danger: a filled button, for the final confirmation only. */
  solid?: boolean;
}) {
  const { colors } = useAppTheme();
  const Icon = danger ? Trash : title.startsWith('Lưu') ? Check : null;
  const [foreground, background] = !on
    ? [colors.onSurfaceVariant, colors.surfaceContainerHighest]
    : danger && solid
    ? [colors.onError, colors.error]
    : danger
    ? [colors.error, 'transparent']
    : soft
    ? [colors.onSecondaryContainer, colors.secondaryContainer]
    : [colors.onPrimary, colors.primary];
  const style = [s.button, { backgroundColor: background }];
  const content = (
    <>
      {Icon && <Icon size={20} color={foreground} />}
      <T mid bold size={typeScale.body} color={foreground}>
        {title}
      </T>
    </>
  );
  if (!on)
    return (
      <View
        accessible
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled: true }}
        style={style}
      >
        {content}
      </View>
    );
  return (
    <Tap
      label={title}
      on={on}
      onDark={background === colors.primary || background === colors.error}
      style={style}
    >
      {content}
    </Tap>
  );
}

const s = StyleSheet.create({
  button: {
    ...row,
    ...center,
    gap: 8,
    minHeight: componentSize.button,
    borderRadius: shape.pill,
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
});
