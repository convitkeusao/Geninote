import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useAppTheme, center } from '../../theme';
import { WindShape } from './WindShape';
import { T } from './T';
import { Button } from './Button';

/* ---------- Display ---------- */

export function Empty({
  title = 'Chưa có dữ liệu',
  hint,
  action,
  on,
}: {
  title?: string;
  hint?: string;
  /** The one thing to do from here. */
  action?: string;
  on?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={s.empty}>
      <WindShape />
      <T mid bold>
        {title}
      </T>
      {!!hint && (
        <T mid size={15} color={colors.onSurfaceVariant}>
          {hint}
        </T>
      )}
      {!!action && (
        <View style={s.emptyAction}>
          <Button title={action} on={on} />
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  empty: { ...center, flexGrow: 1, gap: 8, padding: 24, minHeight: 170 },
  emptyAction: { paddingTop: 16 },
});
