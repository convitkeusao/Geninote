import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../../theme';
import { Text } from '../text/Text';
import { PressableBase } from '../buttons/PressableBase';

export function InfoRow({
  label,
  value: given = '',
  late,
  onPress,
  children,
}: {
  label: string;
  value?: string;
  late?: boolean;
  onPress?: () => void;
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const value = given || (onPress ? 'Thêm' : '');
  return (
    <PressableBase
      onPress={onPress}
      disabled={!onPress}
      accessible={!children}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={children ? undefined : label + ', ' + value}
    >
      <View style={s.row}>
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
    </PressableBase>
  );
}

const s = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  label: { minWidth: 96 },
  value: { flex: 1, textAlign: 'right' },
});
