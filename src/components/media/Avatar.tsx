import React from 'react';
import { UserRound } from '../icons/icons';
import { RoundIcon, initial } from './RoundIcon';

/** The first letter of the user's name, else a person. */
export const Avatar = ({
  name = '',
  size = 40,
}: {
  name?: string;
  size?: number;
}) => (
  <RoundIcon
    {...(initial(name) ? { letter: name } : { icon: UserRound })}
    size={size}
  />
);
