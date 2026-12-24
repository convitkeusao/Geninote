import React, { useEffect, useState } from 'react';
import {
  NativeModules,
  StatusBar,
  StyleSheet,
  View,
  useColorScheme,
} from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button, T } from '../components';
import { usePin } from '../features/security';
import { center, darkTheme, lightTheme } from '../theme';
import { useFinance } from './hooks/useFinance';
import Main from './Main';

const lock = NativeModules.FinanceLock;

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
  // Until then nothing is drawn, and the splash picture of Android stays in view.
  const started = pin.screen ? !pin.checking : known || failed;
  useEffect(() => {
    if (started) lock?.started?.();
  }, [started]);
  // The splash picture follows the phone, not the theme chosen in the app.
  const darkBehind = started ? dark : systemDark;
  return (
    <PaperProvider theme={theme}>
      <StatusBar barStyle={darkBehind ? 'light-content' : 'dark-content'} />
      {data ? (
        <Main {...finance} data={data} dark={dark} pin={pin} />
      ) : pin.screen ? null : failed ? (
        <View style={s.failed}>
          <T>Không thể đọc dữ liệu. Bản lưu vẫn được giữ.</T>
          <Button title="Thử lại" onPress={finance.load} />
        </View>
      ) : (
        <View accessible accessibilityLabel="Đang mở" style={s.loading} />
      )}
      {pin.screen && !pin.checking && (
        <View style={StyleSheet.absoluteFill}>{pin.screen}</View>
      )}
    </PaperProvider>
  );
}

const s = StyleSheet.create({
  failed: { ...center, flex: 1, gap: 16 },
  loading: { flex: 1 },
});
