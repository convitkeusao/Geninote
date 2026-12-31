import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../../theme';
import { PressableBase } from '../buttons/PressableBase';
import { type AppIcon, ChevronDown } from '../icons/icons';
import { Text } from '../text/Text';

export function SelectField({
  label,
  icon: Glyph,
  value = '',
  focused = false,
  onPress,
  children,
}: {
  label: string;
  icon?: AppIcon;
  value?: string;
  focused?: boolean;
  onPress?: () => void;
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const shown = value || 'Thêm';
  const ink = focused ? colors.primary : colors.onSplashMuted;
  return (
    <PressableBase
      onPress={onPress}
      accessible={!children}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={children ? undefined : label + ', ' + shown}
      style={[s.field, { backgroundColor: colors.card }]}
    >
      {Glyph && <Glyph size={24} color={ink} />}
      <View style={s.words}>
        <Text
          variant="labelMedium"
          textBreakStrategy="simple"
          style={{ color: ink }}
        >
          {label}
        </Text>
        {children ?? (
          <Text
            variant="bodyLarge"
            numberOfLines={1}
            style={{ color: value ? colors.onSplash : colors.onSplashMuted }}
          >
            {shown}
          </Text>
        )}
      </View>
      {!children && onPress && (
        <ChevronDown size={24} color={colors.onSplashMuted} />
      )}
    </PressableBase>
  );
}

export const Fields = ({ children }: { children: React.ReactNode }) => (
  <View style={s.fields}>{children}</View>
);

const s = StyleSheet.create({
  fields: {
    gap: 2,
    marginHorizontal: 16,
    borderRadius: 24,
    overflow: 'hidden',
  },
  field: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  words: { flex: 1, gap: 2 },
});
