import React, { useRef, useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { fonts, useAppTheme } from '../../../theme';
import type { AppIcon } from '../icons/icons';
import { SelectField } from './SelectField';

export function TextInputRow({
  label,
  icon,
  value,
  set,
  placeholder = 'Thêm',
  maxLength = 160,
  number,
}: {
  label: string;
  icon?: AppIcon;
  value: string;
  set: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  number?: boolean;
}) {
  const { colors } = useAppTheme();
  const input = useRef<TextInput>(null);
  const [focused, setFocused] = useState(false);
  return (
    <SelectField
      label={label}
      icon={icon}
      focused={focused}
      onPress={() => input.current?.focus()}
    >
      <TextInput
        ref={input}
        value={value}
        onChangeText={set}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={colors.onSplashMuted}
        cursorColor={colors.primary}
        selectionColor={colors.selection}
        accessibilityLabel={label}
        maxLength={maxLength}
        keyboardType={number ? 'number-pad' : 'default'}
        style={[s.input, { color: colors.onSplash }]}
      />
    </SelectField>
  );
}

const s = StyleSheet.create({
  input: {
    ...fonts.bodyLarge,
    lineHeight: undefined,
    minHeight: 24,
    padding: 0,
  },
});
