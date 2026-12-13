import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useAppTheme, row, componentSize } from '../../theme';
import { Check, Wallet } from '../icons/icons';
import { ListGroup } from './ListGroup';
import { Tap } from './Tap';
import { IconTile } from './IconTile';
import { categoryIcons } from './categoryIcons';
import { T } from './T';

/** The list a SelectField opens. One row is always marked as the current choice. */
export type Option<V extends string> = {
  value: V;
  title: string;
  detail?: string;
  color?: string;
  cat?: string;
};
export function Options<V extends string>({
  items,
  value,
  set,
}: {
  items: Option<V>[];
  value?: V;
  set: (value: V) => void;
}) {
  const { colors } = useAppTheme();
  return (
    <ListGroup>
      {items.map(item => (
        <Tap
          key={item.value}
          on={() => set(item.value)}
          label={item.title}
          selected={item.value === value}
          style={[s.option, s.itemBleed]}
        >
          {item.cat && <IconTile icon={categoryIcons[item.cat] || Wallet} />}
          {item.color && (
            <View style={[s.swatch, { backgroundColor: item.color }]} />
          )}
          <View style={s.copy}>
            <T bold={item.value === value}>{item.title}</T>
            {!!item.detail && (
              <T size={15} color={colors.onSurfaceVariant}>
                {item.detail}
              </T>
            )}
          </View>
          {item.value === value && <Check size={20} color={colors.primary} />}
        </Tap>
      ))}
    </ListGroup>
  );
}

const s = StyleSheet.create({
  copy: { flex: 1, gap: 2 },
  option: {
    ...row,
    gap: 16,
    minHeight: componentSize.row,
    paddingVertical: 8,
  },
  swatch: { width: 16, height: 16, borderRadius: 8 },
  // Inside a card the ripple runs from edge to edge.
  itemBleed: { marginHorizontal: -16, paddingHorizontal: 16 },
});
