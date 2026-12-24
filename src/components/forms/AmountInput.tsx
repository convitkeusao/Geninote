import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Text } from 'react-native-paper';
import { fmt } from '../../domain/domain';
import { useAppTheme } from '../../theme';

const digits = (text: string) => text.replace(/\D/g, '').slice(0, 15);

/** The large amount at the top of a form: grey while there is none. */
export function AmountInput({
  label,
  caption,
  typing,
  value,
  set,
}: {
  label: string;
  /** The label is also shown, when the title does not say what the amount is. */
  caption?: boolean;
  /** The keyboard opens with the page. */
  typing?: boolean;
  value: string;
  set: (value: string) => void;
}) {
  const { colors } = useAppTheme();
  const number = useRef<TextInput>(null);
  useEffect(() => {
    if (!typing) return;
    // autoFocus is lost here: Android moves the focus when the row pressed goes away.
    const timer = setTimeout(() => number.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, [typing]);
  // Typing replaces the amount that is there. Not selectTextOnFocus: Android then
  // selects again after each digit. The tap places its cursor first.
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
  const size = value.length > 11 ? 26 : value.length > 8 ? 36 : 48;
  const ink = {
    color: Number(value) > 0 ? colors.onSplash : colors.onSplashMuted,
  };
  return (
    // The number alone is a small thing to hit.
    <Pressable
      accessible={false}
      onPress={() => number.current?.focus()}
      style={s.area}
    >
      {caption && (
        <Text variant="bodyLarge" style={{ color: colors.onSplashMuted }}>
          {label}
        </Text>
      )}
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
          cursorColor={colors.onSplash}
          selectionColor={colors.splashField}
          accessibilityLabel={label}
          style={[s.number, { fontSize: size }, ink]}
        />
        <Text maxFontSizeMultiplier={1.15} style={[{ fontSize: size }, ink]}>
          đ
        </Text>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  area: { minHeight: 88, alignItems: 'center', justifyContent: 'center' },
  amount: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 24,
  },
  number: { padding: 0, textAlign: 'right', fontFamily: 'sans-serif' },
});
