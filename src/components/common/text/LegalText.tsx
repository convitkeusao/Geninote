import React from 'react';
import { StyleSheet, type StyleProp, type TextStyle } from 'react-native';
import { useAppTheme } from '../../../theme';
import { Text } from './Text';

const legal = ['Điều khoản dịch vụ', 'Chính sách quyền riêng tư']
  .map(name => name.replace(/ /g, '\u00A0'))
  .join('  ·  ');

export function LegalText({ style }: { style?: StyleProp<TextStyle> }) {
  const { colors } = useAppTheme();
  return (
    <Text
      variant="labelMedium"
      style={[s.legal, { color: colors.onSplashMuted }, style]}
    >
      {legal}
    </Text>
  );
}

const s = StyleSheet.create({
  legal: { width: '100%', textAlign: 'center' },
});
