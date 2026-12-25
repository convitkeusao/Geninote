import React from 'react';
import { StyleSheet, View } from 'react-native';
import { InfoRow } from '../lists/InfoRow';
import { Toggle } from '../buttons/Toggle';

export function ToggleRow({
  label,
  value,
  set,
}: {
  label: string;
  value: boolean;
  set: (value: boolean) => void;
}) {
  return (
    <InfoRow label={label}>
      <View style={s.end}>
        <Toggle label={label} value={value} onValueChange={() => set(!value)} />
      </View>
    </InfoRow>
  );
}

const s = StyleSheet.create({ end: { flex: 1, alignItems: 'flex-end' } });
