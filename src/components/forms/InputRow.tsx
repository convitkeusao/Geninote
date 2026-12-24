import React from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { useAppTheme } from '../../theme';
import { InfoRow } from '../lists/InfoRow';

/** A row whose value is typed in. */
export function InputRow({
  label,
  value,
  set,
  placeholder = 'Thêm',
  maxLength = 160,
  last,
  children,
}: {
  label: string;
  value: string;
  set: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  last?: boolean;
  /** After the text, such as a button. */
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <InfoRow label={label} last={last}>
      <TextInput
        value={value}
        onChangeText={set}
        placeholder={placeholder}
        placeholderTextColor={colors.onSplashMuted}
        cursorColor={colors.onSplash}
        selectionColor={colors.splashField}
        accessibilityLabel={label}
        maxLength={maxLength}
        style={[s.input, { color: colors.onSplash }]}
      />
      {children}
    </InfoRow>
  );
}

const s = StyleSheet.create({
  input: {
    flex: 1,
    minHeight: 48,
    padding: 0,
    fontSize: 16,
    letterSpacing: 0.5,
    textAlign: 'right',
    fontFamily: 'sans-serif',
  },
});
