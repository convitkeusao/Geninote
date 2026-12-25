import React, { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { font, fonts, useAppTheme } from '../../../theme';
import { SelectField } from './SelectField';

export function TextInputRow({
  label,
  value,
  set,
  placeholder = 'Thêm',
  maxLength = 160,
}: {
  label: string;
  value: string;
  set: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
}) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);
  return (
    <SelectField label={label} focused={focused}>
      <TextInput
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
        style={[s.input, !!value && s.filled, { color: colors.onSplash }]}
      />
    </SelectField>
  );
}

const s = StyleSheet.create({
  input: {
    ...fonts.bodyLarge,
    lineHeight: undefined,
    flex: 1,
    minHeight: 60,
    padding: 0,
    paddingRight: 18,
    textAlign: 'right',
  },
  filled: font(true),
});
