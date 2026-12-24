import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme, row, componentSize } from '../../theme';
import { Check } from '../icons/icons';
import { Tap } from '../buttons/Tap';
import { type Mark, RoundIcon } from '../media/RoundIcon';
import { T } from '../text/T';

/** The list a choice opens. The one in use is ticked. */
export type Option<V extends string> = {
  value: V;
  title: string;
  look?: Mark;
  detail?: string;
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
    <View>
      {items.map(item => (
        <Tap
          key={item.value}
          onPress={() => set(item.value)}
          label={item.title}
          selected={item.value === value}
          style={s.option}
        >
          {item.look && <RoundIcon {...item.look} />}
          <View style={s.copy}>
            <T>{item.title}</T>
            {!!item.detail && (
              <T size={15} color={colors.onSurfaceVariant}>
                {item.detail}
              </T>
            )}
          </View>
          {item.value === value && <Check size={24} color={colors.primary} />}
        </Tap>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  copy: { flex: 1, gap: 2 },
  option: {
    ...row,
    gap: 16,
    minHeight: componentSize.row,
    // The ripple runs from edge to edge of the sheet.
    marginHorizontal: -16,
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
});
