import React, { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { componentSize, fonts, useAppTheme } from '../../theme';
import { Field } from './Field';

/** A field that is typed in. */
export function InputRow({
  label,
  value,
  set,
  placeholder = 'Thêm',
  maxLength = 160,
  children,
}: {
  label: string;
  value: string;
  set: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  /** After the text, such as a button. */
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);
  return (
    <Field label={label} focused={focused}>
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
        style={[s.input, { color: colors.onSplash }]}
      />
      {children}
    </Field>
  );
}

const s = StyleSheet.create({
  input: {
    ...fonts.bodyLarge,
    // Android cuts marks above and below when the line height is set here.
    lineHeight: undefined,
    flex: 1,
    minHeight: componentSize.row - 2,
    padding: 0,
    paddingRight: 15,
  },
});
