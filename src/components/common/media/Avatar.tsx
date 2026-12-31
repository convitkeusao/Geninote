import React from 'react';
import { useAppTheme } from '../../../theme';
import { UserRound } from '../icons/icons';
import { RoundIcon, initial } from './RoundIcon';

export const Avatar = ({
  name = '',
  size = 40,
}: {
  name?: string;
  size?: number;
}) => {
  const { colors } = useAppTheme();
  return (
    <RoundIcon
      fill={colors.primary}
      ink={colors.onPrimary}
      {...(initial(name) ? { letter: name } : { icon: UserRound })}
      size={size}
    />
  );
};
