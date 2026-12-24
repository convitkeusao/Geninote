import React from 'react';
import { StyleSheet, type StyleProp, type TextStyle } from 'react-native';
import { Text } from 'react-native-paper';
import { useAppTheme } from '../../theme';

// Each name stays whole, so large text breaks between the two.
const legal = ['Điều khoản dịch vụ', 'Chính sách quyền riêng tư']
  .map(name => name.replace(/ /g, '\u00A0'))
  .join('  ·  ');

/** At the foot of a page. Only named for now; both pages will be on the web. */
export function Legal({ style }: { style?: StyleProp<TextStyle> }) {
  const { colors } = useAppTheme();
  return (
    <Text
      variant="labelSmall"
      style={[s.legal, { color: colors.onSplashMuted }, style]}
    >
      {legal}
    </Text>
  );
}

const s = StyleSheet.create({
  // The full width: Android may cut the last word of a text only as wide as itself.
  legal: { width: '100%', textAlign: 'center' },
});
