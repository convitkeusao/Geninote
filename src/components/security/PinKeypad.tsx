import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableBox } from '../common';
import { Delete } from '../common/icons/icons';
import { center, font, row, useAppTheme } from '../../theme';

export function PinDots({
  count,
  error,
  short,
}: {
  count: number;
  error: string;
  short: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <View
      accessible
      accessibilityLabel={`Đã nhập ${count} trên 4 chữ số`}
      style={[s.dots, short && s.close]}
    >
      {[0, 1, 2, 3].map(i => (
        <View
          key={i}
          style={[
            s.dot,
            i < count
              ? {
                  backgroundColor: colors.onSplash,
                  borderColor: colors.onSplash,
                }
              : {
                  borderColor: error ? colors.error : colors.outline,
                },
          ]}
        />
      ))}
    </View>
  );
}

export function PinKeypad({
  short,
  off,
  input,
}: {
  short: boolean;
  off: boolean;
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
              <PressableBox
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
              </PressableBox>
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
