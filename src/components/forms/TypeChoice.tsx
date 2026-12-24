import React from 'react';
import { ChoiceTile, Choices } from './ChoiceTile';
import { walletLook } from '../media/looks';

/** What a wallet or goal is for. */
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
          on={type === value}
          onPress={() => set(type)}
        />
      ))}
    </Choices>
  );
}
