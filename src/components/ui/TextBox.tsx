import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Text } from 'react-native-paper';
import { fmt } from '../../domain/domain';
import { useAppTheme } from '../../theme';

/** A filled text field: small label, value, and a line that marks the focus. */
export function TextBox({
  label,
  value,
  set,
  hint = 'Ví dụ: Vietcombank',
  numeric = false,
}: {
  label: string;
  hint?: string;
  value: string;
  set: (value: string) => void;
  numeric?: boolean;
}) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);
  const tint = focused ? colors.primary : colors.onSurfaceVariant;
  return (
    <View style={[s.box, { backgroundColor: colors.surfaceContainerHighest }]}>
      <Text
        variant="bodySmall"
        pointerEvents="none"
        style={[s.boxLabel, { color: tint }]}
      >
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        value={numeric && value ? fmt(Number(value)) : value}
        onChangeText={text =>
          set(numeric ? text.replace(/\D/g, '').slice(0, 15) : text)
        }
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType={numeric ? 'number-pad' : 'default'}
        maxLength={numeric ? 19 : 80}
        placeholder={numeric ? '0' : hint}
        placeholderTextColor={colors.onSurfaceVariant}
        cursorColor={colors.primary}
        selectionColor={colors.primaryContainer}
        style={[s.boxInput, { color: colors.onSurface }]}
      />
      {/* Laid over the box, so a thicker line does not move the text. */}
      <View
        style={[s.boxLine, { height: focused ? 2 : 1, backgroundColor: tint }]}
      />
    </View>
  );
}

const s = StyleSheet.create({
  box: {
    height: 60,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    overflow: 'hidden',
  },
  boxLabel: { position: 'absolute', top: 8, left: 16, right: 16 },
  // The whole box takes the tap, not only the line of text.
  boxInput: {
    flex: 1,
    paddingTop: 24,
    paddingBottom: 6,
    paddingHorizontal: 16,
    fontSize: 16,
    letterSpacing: 0.5,
    fontFamily: 'sans-serif',
  },
  boxLine: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
