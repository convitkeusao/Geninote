import React from 'react';
import { ChoiceTile, Choices } from './ChoiceTile';
import { walletLook } from '../media/iconStyles';

export function TypeChoice({
  types,
  value,
  set,
}: {
  types: string[];
  value: string;
  set: (type: string) => void;
}) {
  return (
    <Choices>
      {types.map(type => (
        <ChoiceTile
          key={type}
          label={type}
          icon={walletLook(type).icon}
          tone={walletLook(type)}
          on={type === value}
          onPress={() => set(type)}
        />
      ))}
    </Choices>
  );
}
