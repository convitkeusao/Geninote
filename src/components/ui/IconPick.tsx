import React from 'react';
import { StyleSheet, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';
import { useAppTheme } from '../../theme';
import { type Tone, iconOf } from './WalletAvatar';

/** Round choices for what a wallet or goal is for. */
export function IconPick({
  types,
  value,
  tone,
  set,
  spread,
}: {
  types: string[];
  value: string;
  tone: Tone;
  set: (type: string) => void;
  /** One row from edge to edge. */
  spread?: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[s.icons, spread && s.spread]}>
      {types.map(key => {
        const on = key === value;
        return (
          <TouchableRipple
            key={key}
            borderless
            onPress={() => set(key)}
            accessibilityRole="radio"
            accessibilityLabel={key}
            accessibilityState={{ selected: on }}
            style={[
              s.circle,
              s.icon,
              {
                backgroundColor: on
                  ? colors[tone[1]]
                  : colors.surfaceContainerHighest,
                borderColor: on
                  ? colors[tone[3]]
                  : colors.surfaceContainerHighest,
              },
            ]}
          >
            {React.createElement(iconOf(key), {
              size: 24,
              color: on ? colors[tone[2]] : colors.onSurfaceVariant,
            })}
          </TouchableRipple>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  icons: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  spread: { flexWrap: 'nowrap', gap: 0, justifyContent: 'space-between' },
  icon: { width: 52, height: 52, borderRadius: 26, borderWidth: 2 },
});
