import React from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FadeIn, Logo, PressableBase, Text } from '../components/common';
import {
  Donut,
  Book,
  Document,
  Savings,
  Settings,
  Wallet,
  type AppIcon,
} from '../components/common/icons/icons';
import { useProgress } from '../hooks/useProgress';
import { componentSize, row, useAppTheme } from '../theme';
import type { Screen } from './routes';

export const menuPages: [title: string, icon: AppIcon, screen: Screen][] = [
  ['Ngân sách', Donut, 'Ngân sách'],
  ['Tài khoản', Wallet, 'Tài khoản'],
  ['Sao kê', Document, 'Sao kê'],
  ['Sổ nợ', Book, 'Sổ nợ'],
  ['Mục tiêu tiết kiệm', Savings, 'Mục tiêu'],
  ['Cài đặt', Settings, 'Cài đặt'],
];
const groups = [
  menuPages.slice(0, 3),
  menuPages.slice(3, 5),
  menuPages.slice(5),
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
        variant="titleMedium"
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
  const panel = Math.min(320, width - 56);
  const translateX = useProgress({ duration: 250 }).interpolate({
    inputRange: [0, 1],
    outputRange: [-panel, 0],
  });
  const open = (screen: Screen) => () => {
    close();
    go(screen);
  };
  return (
    <View accessibilityViewIsModal style={StyleSheet.absoluteFill}>
      <FadeIn style={StyleSheet.absoluteFill}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Đóng menu"
          onPress={close}
          style={[s.grow, { backgroundColor: colors.menuScrim }]}
        />
      </FadeIn>
      <Animated.View
        style={[
          s.panel,
          {
            width: panel,
            backgroundColor: colors.card,
            transform: [{ translateX }],
          },
        ]}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: top + 8,
            paddingBottom: bottom + 16,
          }}
        >
          <View style={s.name}>
            <Logo size={28} />
            <Text
              variant="titleLarge"
              numberOfLines={1}
              style={{ color: colors.onSplash }}
            >
              Addon GeniNote
            </Text>
          </View>
          {groups.map((pages, i) => (
            <View key={pages[0][0]}>
              {i > 0 && (
                <View style={[s.line, { backgroundColor: colors.outline }]} />
              )}
              {pages.map(([title, icon, screen]) => (
                <MenuRow
                  key={title}
                  title={title}
                  icon={icon}
                  onPress={open(screen)}
                />
              ))}
            </View>
          ))}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  panel: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderTopRightRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  name: { ...row, height: 64, paddingHorizontal: 28 },
  line: { height: 1, marginHorizontal: 28, marginVertical: 8 },
  row: {
    ...row,
    gap: 16,
    minHeight: componentSize.row,
    paddingHorizontal: 28,
  },
});
