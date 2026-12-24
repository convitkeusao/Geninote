import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fade, Press, Text } from '../../components';
import {
  Donut,
  Handshake,
  Savings,
  Settings,
  Wallet,
  type AppIcon,
} from '../../components/icons/icons';
import { componentSize, row, useAppTheme } from '../../theme';
import type { Screen } from '../types';

/** Every page that has no tab of its own. */
export const menuPages: [title: string, icon: AppIcon, screen: Screen][] = [
  ['Ngân sách', Donut, 'Ngân sách'],
  ['Tài khoản', Wallet, 'Tài khoản'],
  ['Sổ nợ', Handshake, 'Sổ nợ'],
  ['Mục tiêu tiết kiệm', Savings, 'Mục tiêu'],
  ['Cài đặt', Settings, 'Cài đặt'],
];

/** One line of the menu; "on" only for a tab, in the drawer of a wide window. */
export function MenuRow({
  title,
  icon: Glyph,
  on = false,
  onPress,
}: {
  title: string;
  icon: AppIcon;
  on?: boolean;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const color = on ? colors.primary : colors.onSplash;
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={s.row}
    >
      <Glyph size={24} color={color} filled={on} />
      <Text
        variant={on ? 'titleMedium' : 'bodyLarge'}
        maxFontSizeMultiplier={1.3}
        style={[s.grow, { color }]}
      >
        {title}
      </Text>
    </Press>
  );
}

/** The menu behind ☰ on the tabs. */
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
  return (
    <View accessibilityViewIsModal style={StyleSheet.absoluteFill}>
      <Fade style={StyleSheet.absoluteFill}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Đóng menu"
          onPress={close}
          style={[s.grow, { backgroundColor: colors.menuScrim }]}
        />
        <View
          style={[
            s.panel,
            {
              // The shade covers the whole screen, the menu not the bars of the phone.
              top,
              bottom,
              width: Math.min(320, width - 56),
              backgroundColor: colors.surface,
            },
          ]}
        >
          <ScrollView contentContainerStyle={s.content}>
            <View style={s.name}>
              <Text variant="titleLarge" numberOfLines={1}>
                Addon GeniNote
              </Text>
            </View>
            {menuPages.map(([title, icon, screen]) => (
              <MenuRow
                key={title}
                title={title}
                icon={icon}
                onPress={() => {
                  close();
                  go(screen);
                }}
              />
            ))}
          </ScrollView>
        </View>
      </Fade>
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  content: { paddingVertical: 8 },
  panel: {
    position: 'absolute',
    left: 0,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    overflow: 'hidden',
  },
  name: { height: 64, justifyContent: 'center', paddingHorizontal: 28 },
  row: {
    ...row,
    gap: 16,
    minHeight: componentSize.row,
    paddingHorizontal: 28,
  },
});
