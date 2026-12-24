import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../theme';
import { Press } from '../buttons/Press';
import { Text } from '../text/Text';

/** A grey box with its name before and its value at the end. Pressed, it opens a choice. */
export function Field({
  label,
  value = '',
  focused = false,
  onPress,
  children,
}: {
  label: string;
  /** Without one it says "Thêm". */
  value?: string;
  /** Being typed in. */
  focused?: boolean;
  onPress?: () => void;
  /** In place of the value. */
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const shown = value || 'Thêm';
  return (
    <Press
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
    </Press>
  );
}

/** The fields of a form, one below the other. */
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
    // Always there, so nothing moves when it is seen.
    borderWidth: 2,
    borderRadius: 20,
    paddingLeft: 18,
  },
  value: { flex: 1, paddingRight: 18, textAlign: 'right' },
});
