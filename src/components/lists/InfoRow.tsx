import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { useAppTheme } from '../../theme';

/** A grey label, its value at the end, and a line below unless it is the last. */
export function InfoRow({
  label,
  value: given = '',
  late,
  last,
  onPress,
  children,
}: {
  label: string;
  /** Without one, a line that can be pressed says "Thêm". */
  value?: string;
  /** The value is overdue. */
  late?: boolean;
  last?: boolean;
  onPress?: () => void;
  /** In place of the value. */
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const value = given || (onPress ? 'Thêm' : '');
  return (
    <TouchableRipple
      onPress={onPress}
      disabled={!onPress}
      accessible={!children}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={children ? undefined : label + ', ' + value}
    >
      <View
        style={[
          s.row,
          { borderColor: last ? 'transparent' : colors.splashLine },
        ]}
      >
        <Text
          variant="bodyLarge"
          textBreakStrategy="simple"
          style={[s.label, { color: colors.onSplashMuted }]}
        >
          {label}
        </Text>
        {children ?? (
          <Text
            variant="bodyLarge"
            numberOfLines={2}
            style={[
              s.value,
              {
                color: late
                  ? colors.error
                  : given
                  ? colors.onSplash
                  : colors.onSplashMuted,
              },
            ]}
          >
            {value}
          </Text>
        )}
      </View>
    </TouchableRipple>
  );
}

const s = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginHorizontal: 24,
    borderBottomWidth: 1,
  },
  // Android measures a word as short as "Ví" too narrow and cuts it.
  label: { minWidth: 96 },
  value: { flex: 1, textAlign: 'right' },
});
