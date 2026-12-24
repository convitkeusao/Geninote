import React from 'react';
import { View, StyleSheet, Text, useWindowDimensions } from 'react-native';
import { center, font, useAppTheme } from '../../../theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tap } from '../../../components';
import { Keypad, PinDots } from '../components/Keypad';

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
  /** A digit or "del". */
  input: (key: string) => void;
  cancel: () => void;
  retry: () => void;
  forgot: () => void;
  eraseAll: () => void;
}) {
  const { colors } = useAppTheme();
  const inset = useSafeAreaInsets();
  const setup = mode === 'setup';
  // A short phone gets smaller keys and gaps.
  const short = useWindowDimensions().height < 720;
  const canCancel =
    mode === 'disable' || setup || mode === 'confirm' || mode === 'reset';
  const title = setup
    ? 'Đặt mã PIN'
    : mode === 'confirm'
    ? 'Nhập lại mã PIN'
    : mode === 'disable'
    ? 'Tắt khóa PIN'
    : mode === 'status'
    ? 'Đang kiểm tra khóa…'
    : mode === 'reset'
    ? 'Quên mã PIN'
    : 'Nhập mã PIN';
  // Without a keypad there is one button, where the sign-in page has its own.
  const button = (
    label: string,
    on: () => void,
    color: string,
    ground: string,
    ink = color,
  ) => (
    <>
      <View style={s.above} />
      <Tap
        onPress={on}
        onDark={ground === colors.error}
        style={[
          s.pill,
          { borderColor: color, backgroundColor: ground },
          { marginBottom: short ? 72 : 144 },
        ]}
      >
        <Text style={[s.label, { color: ink }]}>{label}</Text>
      </Tap>
    </>
  );
  return (
    <View
      style={[
        s.page,
        {
          backgroundColor: colors.splash,
          paddingTop: inset.top + 8,
          paddingBottom: inset.bottom + 12,
        },
      ]}
    >
      <View style={s.top}>
        {canCancel && (
          <Tap label="Hủy" style={s.link} onPress={cancel}>
            <Text style={[s.label, { color: colors.onSplashMuted }]}>Hủy</Text>
          </Tap>
        )}
      </View>
      {!short && <View style={s.grow} />}
      <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={1.3}
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[s.title, short && s.close, { color: colors.onSplash }]}
      >
        {title}
      </Text>
      {mode === 'reset' ? (
        <>
          <Text style={[s.explain, { color: colors.onSplashMuted }]}>
            Điện thoại chưa đặt khóa màn hình nên app không xác minh được bạn.
            Để vào lại, bạn cần xóa toàn bộ dữ liệu trong app, rồi khôi phục từ
            bản sao lưu Google nếu có.
          </Text>
          {!!error && (
            <Text style={[s.explain, { color: colors.error }]}>{error}</Text>
          )}
          {erase
            ? button(
                'Chạm lần nữa để xóa vĩnh viễn',
                eraseAll,
                colors.error,
                colors.error,
                colors.onError,
              )
            : button(
                'Xóa dữ liệu và làm lại',
                eraseAll,
                colors.error,
                colors.splash,
              )}
        </>
      ) : mode === 'status' ? (
        <>
          <Text style={[s.explain, { color: colors.error }]}>{error}</Text>
          {button('Thử lại', retry, colors.onSplash, colors.splash)}
        </>
      ) : (
        <>
          <PinDots count={digits.length} error={error} short={short} />
          {/* Two lines are always reserved, so a message never moves the keypad. */}
          <View accessibilityLiveRegion="polite" style={s.message}>
            <Text
              numberOfLines={2}
              adjustsFontSizeToFit
              style={[
                s.messageText,
                {
                  color:
                    error && !blocked ? colors.error : colors.onSplashMuted,
                },
              ]}
            >
              {blocked
                ? 'Nhập sai nhiều lần. Thử lại sau ' + clock(wait)
                : error || ' '}
            </Text>
          </View>
          <Keypad short={short} off={blocked} input={input} />
          {/* Always reserved, so the keypad sits in the same place in every step. */}
          <View style={s.footer}>
            {canRecover && (
              <Tap onPress={forgot} style={s.link}>
                <Text style={[s.label, { color: colors.onSplashMuted }]}>
                  Quên mã PIN?
                </Text>
              </Tap>
            )}
          </View>
          <View style={s.below} />
        </>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 24, overflow: 'hidden' },
  grow: { flex: 1 },
  below: { flex: 2 },
  // Keeps the title about as high as it is over the keypad.
  above: { flex: 4 },
  top: { height: 48, alignItems: 'flex-end' },
  link: {
    ...center,
    minHeight: 48,
    minWidth: 64,
    paddingHorizontal: 16,
    borderRadius: 24,
  },
  label: { ...font(true), fontSize: 16, lineHeight: 24, textAlign: 'center' },
  title: {
    ...font(false),
    fontSize: 32,
    lineHeight: 40,
    marginTop: 16,
    textAlign: 'center',
  },
  explain: {
    ...font(false),
    fontSize: 16,
    lineHeight: 24,
    marginTop: 24,
    maxWidth: 340,
    alignSelf: 'center',
    textAlign: 'center',
  },
  message: { ...center, height: 48, marginTop: 12 },
  messageText: { ...font(false), fontSize: 16, textAlign: 'center' },
  close: { marginTop: 8 },
  footer: { ...center, height: 48, marginTop: 8 },
  pill: {
    ...center,
    width: '100%',
    maxWidth: 480,
    minHeight: 56,
    alignSelf: 'center',
    borderRadius: 28,
    borderWidth: 1,
  },
});
