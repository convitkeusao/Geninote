import React from 'react';
import { StyleSheet, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';
import { Check } from '../icons/icons';
import { useAppTheme } from '../../theme';
import { type Tone, tones } from './WalletAvatar';

export function ColorPick({
  value,
  set,
  size = 40,
}: {
  value: Tone;
  set: (tone: Tone) => void;
  size?: number;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={s.colors}>
      {tones.map(item => {
        const on = item === value;
        return (
          <TouchableRipple
            key={item[0]}
            borderless
            onPress={() => set(item)}
            hitSlop={(48 - size) / 2}
            accessibilityRole="radio"
            accessibilityLabel={item[0]}
            accessibilityState={{ selected: on }}
            style={[
              s.circle,
              s.color,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: colors[item[1]],
                borderColor: on ? colors.onSurface : colors[item[1]],
              },
            ]}
          >
            {on ? <Check size={size / 2} color={colors[item[2]]} /> : <View />}
          </TouchableRipple>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  colors: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  color: { borderWidth: 2 },
});
