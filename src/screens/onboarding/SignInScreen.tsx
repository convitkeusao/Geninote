import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Button,
  Card,
  GoogleButton,
  Logo,
  SlideUp,
  Text,
} from '../../components/common';
import {
  HistoryIcon,
  ReceiptText,
  Wallet,
  type AppIcon,
} from '../../components/common/icons/icons';
import { useAppTheme } from '../../theme';
import { RestoreAnimation } from '../../components/onboarding/RestoreAnimation';

let seen = 0;

function Welcome({ still }: { still: boolean }) {
  const [height, setHeight] = useState(seen);
  const size = Math.min(400, Math.max(160, (height - 76) * 1.5));
  return (
    <Card strong style={s.card}>
      <View
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
        onLayout={e => {
          seen = e.nativeEvent.layout.height;
          setHeight(seen);
        }}
      >
        {height > 0 && (
          <SlideUp
            still={still}
            from={size / 3}
            delay={300}
            duration={700}
            style={{
              position: 'absolute',
              right: size * -0.3,
              bottom: size * -0.34,
            }}
          >
            <Logo size={size} />
          </SlideUp>
        )}
      </View>
      <AppName />
    </Card>
  );
}

function AppName() {
  const { colors } = useAppTheme();
  return (
    <Text style={[s.name, { color: colors.onSplash }]}>
      <Text style={[s.bold, { color: colors.onSplash }]}>Addon</Text> GeniNote
    </Text>
  );
}

export function SignInScreen({
  busy,
  google,
  skip,
}: {
  busy: boolean;
  google: () => void;
  skip: () => void;
}) {
  const [still] = useState(seen > 0);
  const { colors } = useAppTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ backgroundColor: colors.splash }}
      contentContainerStyle={[s.page, s.signIn, { paddingBottom: bottom + 16 }]}
    >
      <Welcome still={still} />
      <SlideUp still={still} delay={450} style={s.wide}>
        <Text
          accessibilityRole="header"
          style={[s.title, { color: colors.onSplash }]}
        >
          Đăng nhập
        </Text>
        <Text style={[s.why, { color: colors.onSplashMuted }]}>
          để sao lưu dữ liệu lên Google Drive
        </Text>
      </SlideUp>
      <View style={s.space} />
      <SlideUp still={still} delay={550} style={[s.wide, s.big]}>
        <GoogleButton strong busy={busy} onPress={google} />
        <Button big kind="quiet" title="Bỏ qua" off={busy} onPress={skip} />
      </SlideUp>
      <View style={s.space} />
    </ScrollView>
  );
}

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
      contentContainerStyle={[s.page, { paddingBottom: bottom + 16 }]}
    >
      <View style={[s.head, s.wide]}>
        <RestoreAnimation size={short ? 80 : 112} moving={busy} />
        <Text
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
                i > 0 && [s.line, { borderColor: colors.track }],
              ]}
            >
              <Glyph size={24} color={colors.onSplashMuted} />
              <Text style={[s.why, { color: colors.onSplashMuted }]}>
                {label}
              </Text>
              <Text
                variant="titleMedium"
                style={[s.why, s.value, { color: colors.onSplash }]}
              >
                {value}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <View style={[s.wide, s.big]}>
        <Button
          kind="strong"
          title={busy ? 'Đang khôi phục…' : 'Khôi phục'}
          busy={busy}
          onPress={restore}
        />
        <Button
          big
          kind="quiet"
          title="Bắt đầu mới"
          off={busy}
          onPress={fresh}
        />
      </View>
      <View style={s.space} />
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
    paddingHorizontal: 16,
  },
  signIn: { paddingTop: 16 },
  space: { flexGrow: 1 },
  card: {
    flexGrow: 6,
    alignSelf: 'stretch',
    minHeight: 160,
    marginHorizontal: 0,
    marginVertical: 0,
  },
  name: { fontSize: 24, lineHeight: 32 },
  bold: { fontWeight: '700' },
  title: { marginTop: 24, marginBottom: 8, fontSize: 32, lineHeight: 40 },
  why: { fontSize: 18, lineHeight: 26 },
  big: { marginTop: 32, gap: 12 },
  head: { flexGrow: 5, alignItems: 'center', justifyContent: 'center' },
  wide: { width: '100%' },
  found: {
    marginTop: 40,
    marginBottom: 24,
    fontSize: 32,
    lineHeight: 40,
    textAlign: 'center',
  },
  fact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 17,
  },
  line: { borderTopWidth: 1 },
  foundTight: { marginTop: 24, marginBottom: 12 },
  factTight: { paddingVertical: 11 },
  value: { flex: 1, textAlign: 'right' },
});
