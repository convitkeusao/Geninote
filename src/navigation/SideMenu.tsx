import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FadeIn, PressableBase, Text } from '../components/common';
import {
  Donut,
  Handshake,
  Savings,
  Settings,
  Wallet,
  type AppIcon,
} from '../components/common/icons/icons';
import { componentSize, row, useAppTheme } from '../theme';
import type { Screen } from './routes';

export const menuPages: [title: string, icon: AppIcon, screen: Screen][] = [
  ['Ngân sách', Donut, 'Ngân sách'],
  ['Tài khoản', Wallet, 'Tài khoản'],
  ['Sổ nợ', Handshake, 'Sổ nợ'],
  ['Mục tiêu tiết kiệm', Savings, 'Mục tiêu'],
  ['Cài đặt', Settings, 'Cài đặt'],
];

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
    <PressableBase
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
    </PressableBase>
  );
}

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
      <FadeIn style={StyleSheet.absoluteFill}>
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
      </FadeIn>
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  content: { paddingVertical: 8 },
  panel: {
    position: 'absolute',
    left: 0,
    borderTopRightRadius: 28,
    borderBottomRightRadius: 28,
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
