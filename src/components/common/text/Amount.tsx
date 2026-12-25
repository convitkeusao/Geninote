import React from 'react';
import { StyleSheet, Text as Plain } from 'react-native';
import { useAppTheme } from '../../../theme';
import { Text } from './Text';

type Props = Omit<React.ComponentProps<typeof Text>, 'children'> & {
  text: string;
  unit?: number;
  late?: boolean;
};

export function Amount({ text, unit = 14, late, style, ...rest }: Props) {
  const { colors } = useAppTheme();
  const number = text.replace(/đ$/, '');
  const color = late
    ? colors.error
    : text.startsWith('+')
    ? colors.income
    : colors.onSplash;
  return (
    <Text
      textBreakStrategy="simple"
      numberOfLines={1}
      {...rest}
      style={[style, { color }]}
    >
      {number}
      {number !== text && (
        <Plain
          style={[
            s.unit,
            {
              fontSize: unit,
              color: late ? colors.error : colors.onSplashMuted,
            },
          ]}
        >
          đ
        </Plain>
      )}
    </Text>
  );
}

const s = StyleSheet.create({
  unit: { fontFamily: 'sans-serif', fontWeight: '400' },
});
