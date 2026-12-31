import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Chip, Note } from '../../components/common';
import { money } from '../../utils';

const parts = [2, 3, 4];

export function RepayChoice({
  left,
  due,
  lent,
  value,
  set,
}: {
  left: number;
  due: number;
  lent: boolean;
  value: string;
  set: (value: string) => void;
}) {
  const typed = Number(value);
  const all = typed === left;
  const term = due > 0 && due < left;
  const part = (label: string, amount: number) => (
    <Chip
      key={label}
      label={label}
      hint={label + ', ' + money(amount)}
      on={typed === amount}
      onPress={() => set(String(amount))}
    />
  );
  const rest = left - typed;
  return (
    <View style={s.choice}>
      <View style={s.row}>
        <Chip label="Tất toán" on={all} onPress={() => set(String(left))} />
        <Chip
          label={lent ? 'Thu từng phần' : 'Trả từng phần'}
          on={!all}
          onPress={() =>
            all && set(String(term ? due : Math.ceil(left / parts[0])))
          }
        />
      </View>
      {!all && (
        <View style={s.row}>
          {term && part('Kỳ này', due)}
          {parts.map(n => part('Chia ' + n, Math.ceil(left / n)))}
        </View>
      )}
      <Note>
        {all
          ? (lent ? 'Thu' : 'Trả') + ' hết ' + money(left)
          : rest > 0
          ? 'Còn lại sau lần này ' + money(rest)
          : 'Nhiều hơn số còn nợ ' + money(-rest)}
      </Note>
    </View>
  );
}

const s = StyleSheet.create({
  choice: { alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
});
