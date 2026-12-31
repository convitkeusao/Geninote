import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme, row, componentSize } from '../../../theme';
import { Button } from '../buttons/Button';
import { Check } from '../icons/icons';
import { PressableBox } from '../buttons/PressableBox';
import { type Mark, RoundIcon } from '../media/RoundIcon';
import { DialogText } from '../text/DialogText';

export type Option<V extends string> = {
  value: V;
  title: string;
  look?: Mark;
  detail?: string;
  button?: boolean;
};
export function OptionList<V extends string>({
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
      {items.map(item =>
        item.button ? (
          <Button
            key={item.value}
            big
            kind={item.value === value ? 'main' : 'outline'}
            title={item.title}
            onPress={() => set(item.value)}
            style={s.button}
          />
        ) : (
          <PressableBox
            key={item.value}
            onPress={() => set(item.value)}
            label={item.title}
            selected={item.value === value}
            style={s.option}
          >
            {item.look && <RoundIcon {...item.look} />}
            <View style={s.copy}>
              <DialogText>{item.title}</DialogText>
              {!!item.detail && (
                <DialogText size={14} color={colors.onSurfaceVariant}>
                  {item.detail}
                </DialogText>
              )}
            </View>
            {item.value === value && <Check size={24} color={colors.primary} />}
          </PressableBox>
        ),
      )}
    </View>
  );
}

const s = StyleSheet.create({
  copy: { flex: 1 },
  button: { marginTop: 12, minHeight: 52, borderRadius: 26 },
  option: {
    ...row,
    gap: 16,
    minHeight: componentSize.row,
    paddingVertical: 8,
  },
});
