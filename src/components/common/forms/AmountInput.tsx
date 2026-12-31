import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { fmt } from '../../../utils';
import { font, strongTheme, useAppTheme } from '../../../theme';
import { Text } from '../text/Text';

const digits = (text: string) => text.replace(/\D/g, '').slice(0, 15);

export function AmountInput({
  label,
  typing,
  value,
  set,
}: {
  label: string;
  typing?: boolean;
  value: string;
  set: (value: string) => void;
}) {
  const theme = useAppTheme();
  const { colors } = strongTheme(theme);
  const number = useRef<TextInput>(null);
  useEffect(() => {
    if (!typing) return;
    const timer = setTimeout(() => number.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, [typing]);
  const wait = useRef(0);
  useEffect(() => () => clearTimeout(wait.current), []);
  const shown = value ? fmt(Number(value)) : '';
  const selectAll = () => {
    if (!shown) return;
    clearTimeout(wait.current);
    wait.current = setTimeout(
      () => number.current?.setSelection(0, shown.length),
      100,
    );
  };
  const ink = {
    color: Number(value) > 0 ? colors.onSplash : colors.onSplashMuted,
  };
  return (
    <Pressable
      accessible={false}
      onPress={() => number.current?.focus()}
      style={[s.area, { backgroundColor: theme.colors.hero }]}
    >
      <Text variant="labelLarge" style={{ color: colors.onSplashMuted }}>
        {label}
      </Text>
      <View style={s.amount}>
        <TextInput
          ref={number}
          value={shown}
          onChangeText={text => {
            clearTimeout(wait.current);
            set(digits(text));
          }}
          onFocus={selectAll}
          keyboardType="number-pad"
          maxFontSizeMultiplier={1.15}
          placeholder="0"
          placeholderTextColor={colors.onSplashMuted}
          cursorColor={colors.primary}
          selectionColor={colors.track}
          accessibilityLabel={label}
          style={[s.number, shown.length > 11 && s.long, ink]}
        />
        <Text
          variant="headlineSmall"
          maxFontSizeMultiplier={1.15}
          style={[s.unit, ink]}
        >
          đ
        </Text>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  area: {
    minHeight: 108,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginHorizontal: 16,
    borderRadius: 28,
    paddingVertical: 12,
  },
  amount: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  number: { ...font(), fontSize: 44, padding: 0, textAlign: 'right' },
  long: { fontSize: 30 },
  unit: { marginTop: 8 },
});
