import React from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Logo, type Mark, RoundIcon } from '../../components';
import {
  Donut,
  Handshake,
  Savings,
  Settings,
  Wallet,
} from '../../components/icons/icons';
import { between, useProgress } from '../../hooks/motion';
import { useAppTheme } from '../../theme';
import type { Screen } from '../types';

const WIDTH = 324;
const money: [string, Mark, Screen][] = [
  ['Ngân sách', { icon: Donut }, 'Ngân sách'],
  ['Tài khoản', { icon: Wallet }, 'Tài khoản'],
  ['Sổ nợ', { icon: Handshake }, 'Sổ nợ'],
  ['Mục tiêu tiết kiệm', { icon: Savings }, 'Mục tiêu'],
];

/** The menu behind ☰ on the tabs: every page that has no tab of its own. */
export function SideMenu({
  close,
  go,
}: {
  close: () => void;
  go: (screen: Screen) => void;
}) {
  const { colors } = useAppTheme();
  const { top, bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const progress = useProgress();
  const row = (title: string, mark: Mark, screen: Screen) => (
    <TouchableRipple
      key={title}
      accessibilityRole="button"
      onPress={() => {
        close();
        go(screen);
      }}
      style={s.row}
    >
      <View style={s.rowBody}>
        <RoundIcon {...mark} size={48} glyph={26} />
        <Text
          variant="titleMedium"
          maxFontSizeMultiplier={1.3}
          style={[s.grow, s.label, { color: colors.onSplash }]}
        >
          {title}
        </Text>
      </View>
    </TouchableRipple>
  );
  const line = (
    <View style={[s.line, { backgroundColor: colors.splashLine }]} />
  );
  return (
    <View accessibilityViewIsModal style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Đóng menu"
          onPress={close}
          style={[s.grow, { backgroundColor: colors.menuScrim }]}
        />
      </Animated.View>
      <Animated.View
        style={[
          s.panel,
          {
            // The shade covers the whole screen, the menu not the bars of the phone.
            top,
            bottom,
            width: Math.min(WIDTH, width - 56),
            backgroundColor: colors.card,
            transform: [{ translateX: between(progress, -WIDTH, 0) }],
          },
        ]}
      >
        <ScrollView contentContainerStyle={s.content}>
          <View style={s.head}>
            <Logo size={52} />
            <Text
              variant="titleLarge"
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[s.grow, s.name, { color: colors.onSplash }]}
            >
              <Text style={s.bold}>Addon</Text> GeniNote
            </Text>
          </View>
          {line}
          {money.map(item => row(...item))}
          {line}
          {row('Cài đặt', { icon: Settings }, 'Cài đặt')}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  content: { paddingVertical: 24 },
  panel: {
    position: 'absolute',
    left: 0,
    borderTopRightRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 18,
    paddingRight: 24,
    marginBottom: 8,
  },
  name: { fontSize: 25, lineHeight: 34 },
  bold: { fontWeight: '700' },
  line: { height: 1, marginHorizontal: 24, marginVertical: 12 },
  label: { fontSize: 20, lineHeight: 28 },
  row: { minHeight: 68, justifyContent: 'center' },
  rowBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    // Under the middle of the logo.
    paddingHorizontal: 20,
  },
});
