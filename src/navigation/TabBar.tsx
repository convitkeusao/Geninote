import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton, PressableBase, Text } from '../components/common';
import { useWindowClass } from '../hooks/useWindowClass';
import { center, componentSize, useAppTheme } from '../theme';
import {
  ChartColumn,
  Dashboard,
  Menu,
  ReceiptText,
  type AppIcon,
} from '../components/common/icons/icons';
import type { Screen } from './routes';
import { MenuRow, menuPages } from './SideMenu';

const routes: { title: string; Icon: AppIcon }[] = [
  { title: 'Tổng quan', Icon: Dashboard },
  { title: 'Giao dịch', Icon: ReceiptText },
  { title: 'Báo cáo', Icon: ChartColumn },
];

export const fabPlace = {
  medium: { top: 64, left: (componentSize.rail - componentSize.fab) / 2 },
  expanded: { top: 72, left: 28 },
};

export default function TabBar({
  active,
  select,
  menu,
  go,
}: {
  active: number;
  select: (i: number) => void;
  menu: () => void;
  go: (screen: Screen) => void;
}) {
  const { colors } = useAppTheme();
  const { bottom } = useSafeAreaInsets();
  const size = useWindowClass();
  const ground = { backgroundColor: colors.card };
  if (size === 'expanded')
    return (
      <View style={[s.drawer, ground]}>
        <View style={s.name}>
          <Text variant="titleLarge" numberOfLines={1}>
            Addon GeniNote
          </Text>
        </View>
        <ScrollView
          style={{
            marginTop: fabPlace.expanded.top - 64 + componentSize.fab + 16,
          }}
          contentContainerStyle={{ paddingBottom: bottom + 16 }}
        >
          {routes.map(({ title, Icon }, i) => (
            <MenuRow
              key={title}
              title={title}
              icon={Icon}
              on={i === active}
              onPress={() => select(i)}
            />
          ))}
          {menuPages.map(([title, icon, screen]) => (
            <MenuRow
              key={title}
              title={title}
              icon={icon}
              onPress={() => go(screen)}
            />
          ))}
        </ScrollView>
      </View>
    );
  const tabs = routes.map(({ title, Icon }, i) => {
    const on = i === active;
    const color = on ? colors.onSplash : colors.onSplashMuted;
    return (
      <PressableBase
        key={title}
        onPress={() => select(i)}
        accessibilityRole="tab"
        accessibilityLabel={title}
        accessibilityState={{ selected: on }}
        style={size === 'compact' ? s.tab : s.railTab}
      >
        {/* Android bỏ khung không có nền, rồi tạo lại mà mất bo góc. */}
        <View
          collapsable={false}
          style={[s.pill, on && { backgroundColor: colors.selection }]}
        >
          <Icon size={24} color={on ? colors.onSelection : color} filled={on} />
        </View>
        <Text
          variant="labelMedium"
          maxFontSizeMultiplier={1.2}
          numberOfLines={1}
          style={{ color }}
        >
          {title}
        </Text>
      </PressableBase>
    );
  });
  if (size === 'compact')
    return (
      <View style={[s.bar, ground, { paddingBottom: bottom }]}>{tabs}</View>
    );
  return (
    <View style={[s.rail, ground]}>
      <IconButton icon={Menu} label="Mở menu" onPress={menu} style={s.menu} />
      {tabs}
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row' },
  tab: { ...center, flex: 1, height: componentSize.tabBar, gap: 4 },
  pill: { ...center, width: 64, height: 32, borderRadius: 16 },
  rail: { width: componentSize.rail, paddingTop: 8 },
  menu: {
    alignSelf: 'center',
    marginBottom: fabPlace.medium.top - 56 + componentSize.fab + 12,
  },
  railTab: { ...center, minHeight: 56, marginBottom: 12, gap: 4 },
  drawer: { width: componentSize.drawer },
  name: { height: 64, justifyContent: 'center', paddingHorizontal: 28 },
});
