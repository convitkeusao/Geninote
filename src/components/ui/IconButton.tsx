import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useAppTheme, center, shape, componentSize } from '../../theme';
import { AppIcon } from '../icons/icons';
import { Tap } from './Tap';

export function IconButton({
  icon: Icon,
  label,
  on,
  filled = false,
  dot = false,
  size = componentSize.target,
}: {
  icon: AppIcon;
  label: string;
  on?: () => void;
  filled?: boolean;
  /** Shows a small marker, such as unread alerts or an active filter. */
  dot?: boolean;
  size?: number;
}) {
  const { colors } = useAppTheme();
  const content = (
    <>
      <Icon size={24} color={on ? colors.onSurface : colors.outlineVariant} />
      {dot && <View style={[s.dot, { backgroundColor: colors.error }]} />}
    </>
  );
  const style = [
    s.iconButton,
    { width: size, height: size },
    filled && { backgroundColor: colors.surfaceContainerLow },
  ];
  return on ? (
    <Tap on={on} label={label} style={style}>
      {content}
    </Tap>
  ) : (
    <View
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: true }}
      style={style}
    >
      {content}
    </View>
  );
}

const s = StyleSheet.create({
  iconButton: { ...center, borderRadius: shape.pill },
  dot: {
    position: 'absolute',
    right: 13,
    top: 13,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
