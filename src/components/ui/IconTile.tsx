import React from 'react';
import { View } from 'react-native';
import { useAppTheme, center, componentSize } from '../../theme';
import { AppIcon } from '../icons/icons';

export function IconTile({
  icon: Icon,
  size = componentSize.badge,
  color,
  background,
}: {
  icon: AppIcon;
  size?: number;
  color?: string;
  background?: string;
}) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        center,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: background || colors.secondaryContainer,
        },
      ]}
    >
      <Icon
        size={Math.round(size * 0.52)}
        color={color || colors.onSecondaryContainer}
      />
    </View>
  );
}
