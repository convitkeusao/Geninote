import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Text } from 'react-native-paper';
import { fmt } from '../../domain/domain';
import { useAppTheme } from '../../theme';

export const digits = (text: string) => text.replace(/\D/g, '').slice(0, 15);

/** The large amount in the middle, under an optional caption. */
export function Amount({
  caption,
  label,
  value,
  set,
}: {
  caption?: string;
  label: string;
  value: string;
  set: (value: string) => void;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={s.amountBlock}>
      {!!caption && (
        <Text variant="titleSmall" style={{ color: colors.onSurfaceVariant }}>
          {caption}
        </Text>
      )}
      <View style={s.amountRow}>
        <TextInput
          value={value ? fmt(Number(value)) : ''}
          onChangeText={text => set(digits(text))}
          keyboardType="number-pad"
          placeholder="0"
          placeholderTextColor={colors.onSurfaceVariant}
          cursorColor={colors.primary}
          selectionColor={colors.primary}
          accessibilityLabel={label}
          style={[s.amount, { color: colors.onSurface }]}
        />
        <Text
          variant="headlineSmall"
          style={{ color: colors.onSurfaceVariant }}
        >
          đ
        </Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  amountBlock: { alignItems: 'center', gap: 6, paddingTop: 8 },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  amount: { fontSize: 36, lineHeight: 44, padding: 0, textAlign: 'right' },
});
