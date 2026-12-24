import React from 'react';
import { StyleSheet, View } from 'react-native';
import { InfoRow } from '../lists/InfoRow';
import { Toggle } from '../buttons/Toggle';

/** A row that is switched on or off. */
export function ToggleRow({
  label,
  value,
  set,
  last,
}: {
  label: string;
  value: boolean;
  set: (value: boolean) => void;
  last?: boolean;
}) {
  return (
    <InfoRow label={label} last={last}>
      <View style={s.end}>
        <Toggle label={label} value={value} onValueChange={() => set(!value)} />
      </View>
    </InfoRow>
  );
}

const s = StyleSheet.create({ end: { flex: 1, alignItems: 'flex-end' } });
