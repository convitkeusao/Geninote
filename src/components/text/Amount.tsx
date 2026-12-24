import React from 'react';
import { StyleSheet, Text as Plain } from 'react-native';
import { Text } from 'react-native-paper';
import { useAppTheme } from '../../theme';

type Props = Omit<React.ComponentProps<typeof Text>, 'children'> & {
  /** As money() or signed() write it, maybe with a word before. */
  text: string;
  /** Size of the "đ". */
  unit?: number;
  /** Over the limit. */
  late?: boolean;
};

/** An amount: the number stands out, its "đ" is small and grey; green with a plus. */
export function Amount({ text, unit = 14, late, style, ...rest }: Props) {
  const { colors } = useAppTheme();
  const number = text.replace(/đ$/, '');
  const color = late
    ? colors.error
    : text.startsWith('+')
    ? colors.incoming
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
