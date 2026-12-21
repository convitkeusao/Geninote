import React from 'react';
import {
  ActivityIndicator,
  StatusBar,
  StyleSheet,
  View,
  useColorScheme,
} from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button } from '../components/ui/Button';
import { T } from '../components/ui/T';
import { usePin } from '../features/security';
import { center, darkTheme, lightTheme } from '../theme';
import { useFinance } from './hooks/useFinance';
import Main from './Main';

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
  const dark = data && data.themeMode !== 'system' ? !!data.dark : systemDark;
  const theme = dark ? darkTheme : lightTheme;
  return (
    <PaperProvider theme={theme}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      {data ? (
        <Main {...finance} data={data} dark={dark} pin={pin} />
      ) : pin.screen ? null : failed ? (
        <View style={s.failed}>
          <T>Không thể đọc dữ liệu. Bản lưu vẫn được giữ.</T>
          <Button title="Thử lại" on={finance.load} />
        </View>
      ) : (
        <ActivityIndicator color={theme.colors.primary} style={s.loading} />
      )}
      {pin.screen && <View style={StyleSheet.absoluteFill}>{pin.screen}</View>}
    </PaperProvider>
  );
}

const s = StyleSheet.create({
  failed: { ...center, flex: 1, gap: 16 },
  loading: { flex: 1 },
});
