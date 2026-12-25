import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../../theme';
import { PressableBase } from '../buttons/PressableBase';
import { Text } from '../text/Text';

export function SelectField({
  label,
  value = '',
  focused = false,
  onPress,
  children,
}: {
  label: string;
  value?: string;
  focused?: boolean;
  onPress?: () => void;
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const shown = value || 'Thêm';
  return (
    <PressableBase
      onPress={onPress}
      accessible={!children}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={children ? undefined : label + ', ' + shown}
      style={[
        s.field,
        {
          backgroundColor: colors.card,
          borderColor: focused ? colors.primary : colors.card,
        },
      ]}
    >
      <Text
        variant="bodyLarge"
        textBreakStrategy="simple"
        style={{ color: colors.onSplashMuted }}
      >
        {label}
      </Text>
      {children ?? (
        <Text
          variant={value ? 'titleMedium' : 'bodyLarge'}
          numberOfLines={1}
          style={[
            s.value,
            { color: value ? colors.onSplash : colors.onSplashMuted },
          ]}
        >
          {shown}
        </Text>
      )}
    </PressableBase>
  );
}

export const Fields = ({ children }: { children: React.ReactNode }) => (
  <View style={s.fields}>{children}</View>
);

const s = StyleSheet.create({
  fields: { gap: 8, paddingHorizontal: 16 },
  field: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 2,
    borderRadius: 20,
    paddingLeft: 18,
  },
  value: { flex: 1, paddingRight: 18, textAlign: 'right' },
});
