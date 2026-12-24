import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Tap } from '../../../components';
import { Delete } from '../../../components/icons/icons';
import { center, font, row, useAppTheme } from '../../../theme';
import { logo } from '../../../theme/colors';

/** Each digit typed fills its dot in one of the logo's colours. */
const dotColors = [logo.left[0], logo.fold[0], logo.right[0], logo.left[2]];

/** How many digits are in; a wrong PIN turns them red. */
export function PinDots({
  count,
  error,
  short,
}: {
  count: number;
  error: string;
  /** A short phone gets smaller gaps. */
  short: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <View
      accessible
      accessibilityLabel={`Đã nhập ${count} trên 4 chữ số`}
      style={[s.dots, short && s.close]}
    >
      {dotColors.map((color, i) => (
        <View
          key={color}
          style={[
            s.dot,
            i < count
              ? { backgroundColor: color, borderColor: color }
              : {
                  borderColor: error ? colors.error : colors.outline,
                },
          ]}
        />
      ))}
    </View>
  );
}

/** 0 to 9 and a key that takes the last one back. */
export function Keypad({
  short,
  off,
  input,
}: {
  short: boolean;
  /** Too many wrong tries. */
  off: boolean;
  /** A digit or "del". */
  input: (key: string) => void;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[s.keypad, short && s.shortPad, off && s.dimmed]}>
      {['123', '456', '789', ' 0x'].map(keys => (
        <View key={keys} style={s.keys}>
          {keys.split('').map(k =>
            k === ' ' ? (
              <View key={k} style={[s.key, short && s.shortKey]} />
            ) : (
              <Tap
                key={k}
                label={k === 'x' ? 'Xóa' : k}
                style={[
                  s.key,
                  short && s.shortKey,
                  k !== 'x' && { backgroundColor: colors.card },
                ]}
                onPress={off ? undefined : () => input(k === 'x' ? 'del' : k)}
              >
                {k === 'x' ? (
                  <Delete color={colors.onSplashMuted} size={24} />
                ) : (
                  <Text
                    allowFontScaling={false}
                    style={[s.digit, { color: colors.onSplash }]}
                  >
                    {k}
                  </Text>
                )}
              </Tap>
            ),
          )}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  dots: { ...row, ...center, gap: 24, height: 16, marginTop: 24 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  close: { marginTop: 8 },
  keypad: { alignSelf: 'center', gap: 16, marginTop: 8 },
  shortPad: { gap: 8, marginTop: 0 },
  dimmed: { opacity: 0.35 },
  keys: { flexDirection: 'row', gap: 24 },
  key: { ...center, width: 72, height: 72, borderRadius: 36 },
  shortKey: { width: 56, height: 56, borderRadius: 28 },
  digit: { ...font(false), fontSize: 24 },
});
