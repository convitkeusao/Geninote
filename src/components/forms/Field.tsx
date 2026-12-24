import React from 'react';
import { StyleSheet, View } from 'react-native';
import { componentSize, useAppTheme } from '../../theme';
import { Press } from '../buttons/Press';
import { Text } from '../text/Text';

/** An outlined field: its name stands in the line, its value inside. Pressed, it opens a choice. */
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
      style={[s.field, { borderColor: colors.outline }]}
    >
      {focused && <View style={[s.focus, { borderColor: colors.primary }]} />}
      <Text
        variant="labelMedium"
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
        style={[
          s.label,
          {
            backgroundColor: colors.splash,
            color: focused ? colors.primary : colors.onSplashMuted,
          },
        ]}
      >
        {label}
      </Text>
      {children ?? (
        <Text
          variant="bodyLarge"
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
  fields: { gap: 16, paddingHorizontal: 16, paddingTop: 8 },
  field: {
    minHeight: componentSize.row,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 4,
    paddingLeft: 15,
  },
  // Over the thin line, so nothing moves.
  focus: {
    position: 'absolute',
    top: -1,
    right: -1,
    bottom: -1,
    left: -1,
    borderWidth: 2,
    borderRadius: 4,
  },
  label: { position: 'absolute', top: -9, left: 11, paddingHorizontal: 4 },
  value: { flex: 1, paddingRight: 15 },
});
