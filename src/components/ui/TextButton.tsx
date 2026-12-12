import React from 'react';
import { StyleSheet } from 'react-native';
import { useAppTheme, center, shape, componentSize } from '../../theme';
import { Tap } from './Tap';
import { T } from './T';

export function TextButton({
  title,
  on,
  color,
}: {
  title: string;
  on: () => void;
  color?: string;
}) {
  const { colors } = useAppTheme();
  return (
    <Tap label={title} on={on} style={s.textButton}>
      <T mid bold size={15} color={color || colors.primary}>
        {title}
      </T>
    </Tap>
  );
}

const s = StyleSheet.create({
  textButton: {
    ...center,
    minHeight: componentSize.target,
    minWidth: 64,
    paddingHorizontal: 12,
    borderRadius: shape.pill,
  },
});
