import React, { useEffect, useRef, useState } from 'react';
import {
  NativeModules,
  StatusBar,
  StyleSheet,
  View,
  useColorScheme,
} from 'react-native';
import { Button, FadeIn, DialogText } from '../components/common';
import { SETTLE_MS, SPLASH_MS } from '../constants';
import { usePin } from '../hooks/usePin';
import { center, darkTheme, lightTheme, ThemeProvider } from '../theme';
import { useFinance } from '../hooks/useFinance';
import MainNavigator from './MainNavigator';

const lock = NativeModules.FinanceLock;
export default function AppNavigator() {
  const pin = usePin();
  const systemDark = useColorScheme() === 'dark';
  const finance = useFinance(!!pin.screen);
  const { data, failed } = finance;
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
  const shown = useRef(false);
  if (!splash && (pin.screen ? !pin.checking : known || failed))
    shown.current = true;
  const started = shown.current;
  useEffect(() => {
    if (!started) return;
    const timer = setTimeout(() => lock?.started?.(), SETTLE_MS * 3);
    return () => clearTimeout(timer);
  }, [started]);
  const darkBehind = started ? dark : systemDark;
  const opening = (
    <View accessible accessibilityLabel="Đang mở" style={s.fill} />
  );
  return (
    <ThemeProvider theme={theme}>
      <StatusBar barStyle={darkBehind ? 'light-content' : 'dark-content'} />
      {started ? (
        <FadeIn delay={SETTLE_MS} style={s.fill}>
          {data ? (
            <MainNavigator {...finance} data={data} dark={dark} pin={pin} />
          ) : pin.screen ? null : failed ? (
            <View style={[s.failed, { backgroundColor: theme.colors.splash }]}>
              <DialogText>
                Không thể đọc dữ liệu. Bản lưu vẫn được giữ.
              </DialogText>
              <Button title="Thử lại" onPress={finance.load} />
            </View>
          ) : (
            opening
          )}
          {pin.screen && !pin.checking && (
            <View style={StyleSheet.absoluteFill}>{pin.screen}</View>
          )}
        </FadeIn>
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
