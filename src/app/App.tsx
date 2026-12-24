import React, { useEffect, useRef, useState } from 'react';
import {
  NativeModules,
  StatusBar,
  StyleSheet,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button, Fade, T } from '../components';
import { usePin } from '../features/security';
import { center, darkTheme, lightTheme, ThemeProvider } from '../theme';
import { useFinance } from './hooks/useFinance';
import Main from './Main';

const lock = NativeModules.FinanceLock;
/** How long the splash picture stays, counted from the opening of the window. */
const SPLASH_MS = 1500;
/** The first screen is laid out unseen for this long, then fades in over the picture. */
const SETTLE_MS = 250;

export default function App() {
  return (
    <SafeAreaProvider>
      <Finance />
    </SafeAreaProvider>
  );
}

/** Lock, theme and data; Main takes over once there is data to show. */
function Finance() {
  const pin = usePin();
  const systemDark = useColorScheme() === 'dark';
  // With a PIN, nothing is read and decrypted before it has been entered.
  const finance = useFinance(!!pin.screen);
  const { data, failed } = finance;
  // Until the data can be read, the theme it had last time.
  const [last] = useState<string>(() => lock?.theme?.() ?? 'system');
  const chosen = !data
    ? last
    : data.themeMode === 'system'
    ? 'system'
    : data.dark
    ? 'dark'
    : 'light';
  const known = !!data;
  useEffect(() => {
    if (known) lock?.keepTheme?.(chosen);
  }, [known, chosen]);
  const dark = chosen === 'system' ? systemDark : chosen === 'dark';
  const theme = dark ? darkTheme : lightTheme;
  const [splash, setSplash] = useState(true);
  useEffect(() => {
    const left = SPLASH_MS - SETTLE_MS - (lock?.openFor?.() ?? 0);
    const timer = setTimeout(() => setSplash(false), Math.max(0, left));
    return () => clearTimeout(timer);
  }, []);
  // Until then nothing is drawn, and the splash picture of Android stays in view.
  const shown = useRef(false);
  if (!splash && (pin.screen ? !pin.checking : known || failed))
    shown.current = true;
  const started = shown.current;
  useEffect(() => {
    if (!started) return;
    // The picture goes only once the screen covers it, or there would be a blank moment.
    const timer = setTimeout(() => lock?.started?.(), SETTLE_MS * 3);
    return () => clearTimeout(timer);
  }, [started]);
  // The splash picture follows the phone, not the theme chosen in the app.
  const darkBehind = started ? dark : systemDark;
  const opening = (
    <View accessible accessibilityLabel="Đang mở" style={s.fill} />
  );
  return (
    <ThemeProvider theme={theme}>
      <StatusBar barStyle={darkBehind ? 'light-content' : 'dark-content'} />
      {started ? (
        <Fade delay={SETTLE_MS} style={s.fill}>
          {data ? (
            <Main {...finance} data={data} dark={dark} pin={pin} />
          ) : pin.screen ? null : failed ? (
            <View style={[s.failed, { backgroundColor: theme.colors.splash }]}>
              <T>Không thể đọc dữ liệu. Bản lưu vẫn được giữ.</T>
              <Button title="Thử lại" onPress={finance.load} />
            </View>
          ) : (
            opening
          )}
          {pin.screen && !pin.checking && (
            <View style={StyleSheet.absoluteFill}>{pin.screen}</View>
          )}
        </Fade>
      ) : (
        opening
      )}
    </ThemeProvider>
  );
}

const s = StyleSheet.create({
  failed: { ...center, flex: 1, gap: 16 },
  fill: { flex: 1 },
});
