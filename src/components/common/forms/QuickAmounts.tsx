import React from 'react';
import { StyleSheet, View } from 'react-native';
import { money } from '../../../utils';
import { Chip } from '../buttons/Chip';

const short = (n: number) =>
  n < 1_000_000
    ? n / 1000 + 'k'
    : String(n / 1_000_000).replace('.', ',') + ' tr';

export function QuickAmounts({
  amounts,
  value,
  set,
}: {
  amounts: number[];
  value: string;
  set: (value: string) => void;
}) {
  const typed = Number(value);
  const list =
    typed > 0 && typed < 1000
      ? [1000, 10_000, 100_000].map(times => typed * times)
      : amounts;
  return (
    <View style={s.row}>
      {list.map(n => (
        <Chip
          key={n}
          label={short(n)}
          hint={money(n)}
          on={n === typed}
          onPress={() => set(String(n))}
        />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
});
