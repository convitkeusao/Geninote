import React from 'react';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, GoogleButton, Legal, Logo } from '../../../components';
import {
  HistoryIcon,
  ReceiptText,
  Wallet,
  type AppIcon,
} from '../../../components/icons/icons';
import { useAppTheme } from '../../../theme';
import { DriveToApp } from '../components/DriveToApp';

/**
 * 04 · Đăng nhập, laid out like Google's own sign-in page and always with a way
 * on without an account. It keeps the ground of the splash screen before it.
 */
export function SignIn({
  busy,
  google,
  skip,
}: {
  /** Google is being asked: the buttons wait, so none can be pressed twice. */
  busy: boolean;
  google: () => void;
  skip: () => void;
}) {
  const { colors } = useAppTheme();
  const { bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const muted = { color: colors.onSplashMuted };
  return (
    <ScrollView
      style={{ backgroundColor: colors.splash }}
      contentContainerStyle={[s.page, { paddingBottom: bottom + 16 }]}
    >
      <View style={s.head}>
        <Logo size={112} />
        <Text
          variant="displaySmall"
          style={[s.title, { color: colors.onSplash }]}
        >
          Đăng nhập
        </Text>
        <Text variant="bodyLarge" style={[s.centered, muted]}>
          để sao lưu dữ liệu Addon GeniNote
        </Text>
      </View>
      <View style={s.actions}>
        <GoogleButton busy={busy} onPress={google} />
        <Button kind="quiet" title="Bỏ qua" off={busy} onPress={skip} />
      </View>
      <Legal style={{ marginTop: height < 720 ? 40 : 64 }} />
    </ScrollView>
  );
}

/** 05 · Tìm thấy dữ liệu cũ: takes the place of the sign-in screen, its buttons in the same spot. */
export function FoundBackup({
  when,
  wallets,
  entries,
  busy,
  fresh,
  restore,
}: {
  when: string;
  wallets: number;
  entries: number;
  busy: boolean;
  fresh: () => void;
  restore: () => void;
}) {
  const { colors } = useAppTheme();
  const { bottom } = useSafeAreaInsets();
  const short = useWindowDimensions().height < 720;
  const facts: [AppIcon, string, string | number][] = [
    [HistoryIcon, 'Sao lưu lúc', when],
    [Wallet, 'Tài khoản', wallets],
    [ReceiptText, 'Giao dịch', entries],
  ];
  return (
    <ScrollView
      style={{ backgroundColor: colors.splash }}
      contentContainerStyle={[
        s.page,
        // As much as the line at the foot of the sign-in page takes.
        { paddingBottom: bottom + (short ? 40 : 100) },
      ]}
    >
      <View style={[s.head, s.wide, short && s.tight]}>
        <DriveToApp size={short ? 80 : 104} moving={busy} />
        <Text
          variant="headlineLarge"
          style={[s.found, short && s.foundTight, { color: colors.onSplash }]}
          accessibilityRole="header"
        >
          Tìm thấy dữ liệu cũ
        </Text>
        <View style={s.wide}>
          {facts.map(([Glyph, label, value], i) => (
            <View
              key={label}
              style={[
                s.fact,
                short && s.factTight,
                i > 0 && [s.line, { borderColor: colors.splashLine }],
              ]}
            >
              <Glyph size={24} color={colors.onSplashMuted} />
              <Text variant="bodyLarge" style={{ color: colors.onSplashMuted }}>
                {label}
              </Text>
              <Text
                variant="titleMedium"
                style={[s.value, { color: colors.onSplash }]}
              >
                {value}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <View style={s.actions}>
        <Button title="Khôi phục" busy={busy} onPress={restore} />
        <Button kind="quiet" title="Bắt đầu mới" off={busy} onPress={fresh} />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 528,
    alignSelf: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  title: { marginTop: 24, marginBottom: 8, textAlign: 'center' },
  centered: { textAlign: 'center' },
  // In the middle of what the buttons leave, so no large gap opens on a tall phone.
  head: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  actions: { width: '100%', gap: 8 },
  wide: { width: '100%' },
  found: { marginTop: 32, marginBottom: 20, textAlign: 'center' },
  fact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 16,
  },
  line: { borderTopWidth: 1 },
  // A short phone keeps both buttons on the screen.
  tight: { paddingVertical: 16 },
  foundTight: { marginTop: 16, marginBottom: 8 },
  factTight: { paddingVertical: 10 },
  value: { flex: 1, textAlign: 'right' },
});
