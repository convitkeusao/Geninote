import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Drawer, Text, TouchableRipple } from 'react-native-paper';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pop } from '../../components';
import { useWindowClass } from '../../hooks/useWindowClass';
import { componentSize, useAppTheme } from '../../theme';
import { recordButton } from '../../theme/colors';
import {
  ChartColumn,
  Dashboard,
  ReceiptText,
  type AppIcon,
} from '../../components/icons/icons';

type IconProps = { size: number; color: string };
const route = (title: string, Icon: AppIcon) => ({
  key: title,
  title,
  accessibilityLabel: title,
  focusedIcon: (p: IconProps) => <Icon size={p.size} color={p.color} filled />,
  unfocusedIcon: (p: IconProps) => <Icon size={p.size} color={p.color} />,
});
const routes = [
  route('Tổng quan', Dashboard),
  route('Giao dịch', ReceiptText),
  route('Báo cáo', ChartColumn),
];

const SHADE = 12;
/** Over the top edge of the bar: Android's own shadow falls down only. */
const Shade = () => (
  <Svg width="100%" height={SHADE} style={s.shade} pointerEvents="none">
    <Defs>
      <LinearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#000" stopOpacity="0" />
        <Stop offset="1" stopColor="#000" stopOpacity="0.04" />
      </LinearGradient>
    </Defs>
    <Rect width="100%" height={SHADE} fill="url(#shade)" />
  </Svg>
);

/** Navigation bar, rail or drawer, depending on how wide the window is. */
export default function TabBar({
  active,
  select,
}: {
  active: number;
  select: (i: number) => void;
}) {
  const { colors } = useAppTheme();
  const { bottom } = useSafeAreaInsets();
  const size = useWindowClass();
  if (size === 'compact')
    return (
      <View
        style={[
          s.bar,
          {
            paddingBottom: bottom,
            backgroundColor: colors.card,
          },
        ]}
      >
        <Shade />
        {routes.map((r, i) => {
          const on = i === active;
          return (
            <TouchableRipple
              key={r.key}
              borderless
              onPress={() => select(i)}
              accessibilityRole="tab"
              accessibilityLabel={r.title}
              accessibilityState={{ selected: on }}
              style={s.tab}
            >
              <View style={s.tabBody}>
                <Pop
                  key={String(on)}
                  from={on ? 0.7 : 1}
                  style={[
                    s.pill,
                    { backgroundColor: on ? colors.tabOn : 'transparent' },
                  ]}
                >
                  {(on ? r.focusedIcon : r.unfocusedIcon)({
                    size: 28,
                    color: on ? recordButton.ink : colors.onSplashMuted,
                  })}
                </Pop>
                <Text
                  variant="labelMedium"
                  maxFontSizeMultiplier={1.2}
                  numberOfLines={1}
                  style={{
                    color: on ? colors.onSplash : colors.onSplashMuted,
                  }}
                >
                  {r.title}
                </Text>
              </View>
            </TouchableRipple>
          );
        })}
      </View>
    );
  const wide = size === 'expanded';
  const theme = {
    colors: {
      secondaryContainer: colors.tabOn,
      onSecondaryContainer: recordButton.ink,
    },
  };
  return (
    <View
      style={[
        wide ? s.drawer : s.rail,
        { paddingTop: 12, backgroundColor: colors.card },
      ]}
    >
      {routes.map((r, i) =>
        wide ? (
          <Drawer.Item
            theme={theme}
            key={r.key}
            label={r.title}
            icon={i === active ? r.focusedIcon : r.unfocusedIcon}
            active={i === active}
            onPress={() => select(i)}
          />
        ) : (
          <Drawer.CollapsedItem
            theme={theme}
            key={r.key}
            label={r.title}
            accessibilityLabel={r.title}
            focusedIcon={r.focusedIcon}
            unfocusedIcon={r.unfocusedIcon}
            active={i === active}
            onPress={() => select(i)}
          />
        ),
      )}
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row' },
  shade: { position: 'absolute', top: -SHADE, left: 0 },
  tab: { flex: 1, height: componentSize.tabBar, borderRadius: 24 },
  tabBody: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  pill: {
    width: 68,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rail: { width: 80 },
  drawer: { width: 360 },
});
