import React from 'react';
import { Animated, View, StyleSheet, Text } from 'react-native';
import {
  ArrowRight,
  Delete,
  LockKeyhole,
} from '../../../components/icons/icons';
import { useProgress } from '../../../hooks/motion';
import { T } from '../../../components/ui/T';
import { Tap } from '../../../components/ui/Tap';
import { center, font, row, useAppTheme } from '../../../theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type PinMode =
  | 'status'
  | 'locked'
  | 'open'
  | 'enabled'
  | 'setup'
  | 'confirm'
  | 'disable'
  // Forgotten PIN on a phone without its own screen lock.
  | 'reset';
const clock = (seconds: number) =>
  Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');

/** The PIN keypad, and the way out when the PIN is forgotten. */
export function PinScreen({
  mode,
  digits,
  error,
  wait,
  blocked,
  erase,
  canRecover,
  input,
  cancel,
  retry,
  forgot,
  eraseAll,
}: {
  mode: PinMode;
  digits: string;
  error: string;
  /** Seconds left before the next try. */
  wait: number;
  blocked: boolean;
  /** Erasing was tapped once and waits for the second tap. */
  erase: boolean;
  canRecover: boolean;
  /** A digit, "del" or "go". */
  input: (key: string) => void;
  cancel: () => void;
  retry: () => void;
  forgot: () => void;
  eraseAll: () => void;
}) {
  const { colors } = useAppTheme();
  const inset = useSafeAreaInsets();
  // A wrong PIN shakes the dots.
  const shake = useProgress({ id: error, duration: 360 });
  const setup = mode === 'setup';
  const canCancel =
    mode === 'disable' || setup || mode === 'confirm' || mode === 'reset';
  const title = setup
    ? 'Đặt mã PIN'
    : mode === 'confirm'
    ? 'Xác nhận mã PIN'
    : mode === 'disable'
    ? 'Tắt khóa PIN'
    : mode === 'status'
    ? 'Đang kiểm tra khóa…'
    : mode === 'reset'
    ? 'Quên mã PIN'
    : 'Nhập mã PIN';
  return (
    <View
      style={[
        s.page,
        {
          backgroundColor: colors.background,
          paddingTop: inset.top + 8,
          paddingBottom: inset.bottom + 12,
        },
      ]}
    >
      <View style={s.top}>
        {canCancel && (
          <Tap label="Hủy" style={s.cancel} on={cancel}>
            <T bold size={15} color={colors.primary}>
              Hủy
            </T>
          </Tap>
        )}
      </View>
      <View style={s.body}>
        <View style={[s.lock, { backgroundColor: colors.primaryContainer }]}>
          <LockKeyhole size={24} color={colors.onPrimaryContainer} />
        </View>
        <View style={s.title}>
          <T mid bold size={22}>
            {title}
          </T>
        </View>
        <Animated.View
          accessible
          accessibilityLabel={`Đã nhập ${digits.length} trên 4 chữ số`}
          style={[
            s.dots,
            (mode === 'status' || mode === 'reset') && s.invisible,
            !!error && {
              transform: [
                {
                  translateX: shake.interpolate({
                    inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
                    outputRange: [0, -10, 10, -6, 6, 0],
                  }),
                },
              ],
            },
          ]}
        >
          {[0, 1, 2, 3].map(i => (
            <View
              key={i}
              style={[
                s.dot,
                {
                  backgroundColor: error
                    ? colors.error
                    : i < digits.length
                    ? colors.primary
                    : colors.outlineVariant,
                },
              ]}
            />
          ))}
        </Animated.View>
        {/* Two lines are always reserved, so a message never moves the keypad. */}
        <View accessibilityLiveRegion="polite" style={s.message}>
          <Text
            numberOfLines={2}
            adjustsFontSizeToFit
            style={[
              s.messageText,
              { color: error ? colors.error : colors.onSurfaceVariant },
            ]}
          >
            {blocked
              ? 'Nhập sai nhiều lần. Thử lại sau ' + clock(wait)
              : error || (setup ? 'Chọn 4 chữ số dễ nhớ với bạn' : ' ')}
          </Text>
        </View>
      </View>
      <View style={[s.keypad, blocked && s.dimmed]}>
        {mode === 'reset' ? (
          <>
            <T mid color={colors.onSurfaceVariant}>
              Điện thoại này chưa đặt khóa màn hình nên không xác minh được bạn
              là chủ máy. Cách còn lại là xóa toàn bộ dữ liệu trong app, rồi
              đăng nhập Google để lấy lại bản sao lưu nếu có.
            </T>
            <Tap
              on={eraseAll}
              onDark={erase}
              style={[
                s.erase,
                {
                  backgroundColor: erase ? colors.error : colors.errorContainer,
                },
              ]}
            >
              <T
                mid
                bold
                color={erase ? colors.onError : colors.onErrorContainer}
              >
                {erase
                  ? 'Chạm lần nữa để xóa vĩnh viễn'
                  : 'Xóa dữ liệu và làm lại'}
              </T>
            </Tap>
          </>
        ) : mode === 'status' ? (
          <Tap on={retry} style={s.retry}>
            <T mid color={colors.primary}>
              Thử lại
            </T>
          </Tap>
        ) : (
          ['123', '456', '789', 'x0>'].map(keys => (
            <View key={keys} style={s.keys}>
              {keys.split('').map(k => (
                <Tap
                  key={k}
                  label={k === 'x' ? 'Xóa' : k === '>' ? 'Tiếp tục' : k}
                  style={[
                    s.key,
                    {
                      backgroundColor:
                        k === 'x'
                          ? 'transparent'
                          : k !== '>'
                          ? colors.surfaceContainerHigh
                          : digits.length === 4
                          ? colors.primary
                          : colors.surfaceContainerHighest,
                    },
                  ]}
                  on={
                    blocked
                      ? undefined
                      : () => input(k === 'x' ? 'del' : k === '>' ? 'go' : k)
                  }
                >
                  {k === 'x' ? (
                    <Delete color={colors.onSurfaceVariant} size={24} />
                  ) : k === '>' ? (
                    <ArrowRight
                      color={
                        digits.length === 4
                          ? colors.onPrimary
                          : colors.onSurfaceVariant
                      }
                      size={24}
                    />
                  ) : (
                    <Text
                      allowFontScaling={false}
                      style={[s.digit, { color: colors.onSurface }]}
                    >
                      {k}
                    </Text>
                  )}
                </Tap>
              ))}
            </View>
          ))
        )}
      </View>
      {/* Always reserved, so the keypad sits in the same place in every step. */}
      <View style={s.footer}>
        {canRecover && (
          <Tap on={forgot} style={s.cancel}>
            <T bold size={15} color={colors.primary}>
              Quên mã PIN?
            </T>
          </Tap>
        )}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  page: {
    flex: 1,
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  top: { height: 48, alignItems: 'flex-end' },
  cancel: { ...center, minHeight: 48, minWidth: 64, borderRadius: 24 },
  body: { ...center, flex: 1 },
  lock: {
    ...center,
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  title: { height: 34, marginTop: 14, justifyContent: 'center' },
  dots: { ...row, ...center, gap: 18, height: 20, marginTop: 24 },
  dot: { width: 16, height: 16, borderRadius: 8 },
  invisible: { opacity: 0 },
  message: { ...center, height: 48, marginTop: 14, alignSelf: 'stretch' },
  messageText: { ...font(true), fontSize: 16, textAlign: 'center' },
  keypad: {
    height: 316,
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  dimmed: { opacity: 0.4 },
  footer: { ...center, height: 52, marginTop: 8 },
  erase: {
    ...center,
    minHeight: 56,
    borderRadius: 28,
  },
  keys: { flexDirection: 'row', gap: 12 },
  key: { ...center, flex: 1, height: 68, borderRadius: 34 },
  digit: { ...font(true), fontSize: 28 },
  retry: { ...center, minHeight: 56 },
});
