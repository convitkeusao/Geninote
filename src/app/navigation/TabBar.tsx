import React from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { Drawer, FAB, Text, TouchableRipple } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../theme';
import Rise from '../../components/overlays/Rise';
import { between, useProgress } from '../../hooks/motion';
import {
  Donut,
  Handshake,
  House,
  Mic,
  PhotoCamera,
  Plus,
  ReceiptText,
  EditNote,
  SyncAlt,
  UserRound,
  X,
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
  route('Trang chủ', House),
  route('Giao dịch', ReceiptText),
  route('Ngân sách', Donut),
  route('Cá nhân', UserRound),
];

/** Material 3 window size classes, by width in dp. */
export function useWindowClass() {
  const { width } = useWindowDimensions();
  return width < 600 ? 'compact' : width < 840 ? 'medium' : 'expanded';
}

/** The pill behind the chosen icon; it widens when its tab is chosen. */
function Indicator({ color }: { color: string }) {
  const progress = useProgress();
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        s.indicator,
        {
          backgroundColor: color,
          opacity: progress,
          transform: [{ scaleX: between(progress, 0.4, 1) }],
        },
      ]}
    />
  );
}

/** Navigation bar, rail or drawer, depending on how wide the window is. */
export default function TabBar({
  active,
  select,
  top,
}: {
  active: number;
  select: (i: number) => void;
  /** Space for the status bar, above the rail or drawer. */
  top: number;
}) {
  const { colors } = useAppTheme();
  const { bottom } = useSafeAreaInsets();
  const size = useWindowClass();
  if (size === 'compact')
    return (
      <View
        style={[
          s.bar,
          { paddingBottom: bottom, backgroundColor: colors.surfaceContainer },
        ]}
      >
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
                <View style={s.icon}>
                  {/* Its own view: Android loses the round corners of one
                      that only gets its colour later. */}
                  {on && <Indicator color={colors.secondaryContainer} />}
                  {(on ? r.focusedIcon : r.unfocusedIcon)({
                    size: 28,
                    color: on
                      ? colors.onSecondaryContainer
                      : colors.onSurfaceVariant,
                  })}
                </View>
                <Text
                  variant="labelMedium"
                  maxFontSizeMultiplier={1.2}
                  numberOfLines={1}
                  style={{
                    color: on ? colors.onSurface : colors.onSurfaceVariant,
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
  return (
    <View
      style={[
        wide ? s.drawer : s.rail,
        { paddingTop: top + 12, backgroundColor: colors.surfaceContainer },
      ]}
    >
      {routes.map((r, i) =>
        wide ? (
          <Drawer.Item
            key={r.key}
            label={r.title}
            icon={i === active ? r.focusedIcon : r.unfocusedIcon}
            active={i === active}
            onPress={() => select(i)}
          />
        ) : (
          <Drawer.CollapsedItem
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

/** A size up from M3's 56dp, and still clear of the 90dp left below Home. */
const FAB_SIZE = 72;

/**
 * Quick-record menu from the Figma frame "01b · Trang chủ – FAB mở":
 * a FAB that turns into a round primary close button, a translucent
 * surface scrim, and a column of primary-container pills above it.
 */
export function RecordMenu({
  open,
  setOpen,
  add,
  record,
  transfer,
  debt,
  receipt,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  add: () => void;
  record: () => void;
  transfer: () => void;
  debt: () => void;
  receipt: () => void;
}) {
  const { colors } = useAppTheme();
  const compact = useWindowClass() === 'compact';
  // Nearest to the thumb last. Income or expense is chosen on the form itself.
  const items: [string, AppIcon, () => void][] = [
    ['Ghi khoản nợ', Handshake, debt],
    ['Chuyển tiền giữa các ví', SyncAlt, transfer],
    ['Chụp hóa đơn', PhotoCamera, receipt],
    ['Nói để ghi', Mic, record],
    ['Ghi giao dịch', EditNote, add],
  ];
  return (
    <View
      pointerEvents="box-none"
      style={[StyleSheet.absoluteFill, s.menuRoot, !compact && s.wide]}
    >
      {open && (
        <Rise from={0} style={StyleSheet.absoluteFill}>
          <Pressable
            accessibilityLabel="Đóng menu ghi giao dịch"
            onPress={() => setOpen(false)}
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: colors.surface + 'B3' },
            ]}
          />
        </Rise>
      )}
      {open && (
        <View style={s.items}>
          {items.map(([label, Glyph, run], i) => (
            // The nearest to the button comes first.
            <Rise key={label} from={16} delay={(items.length - 1 - i) * 30}>
              <TouchableRipple
                borderless
                accessibilityRole="button"
                onPress={() => {
                  setOpen(false);
                  run();
                }}
                style={[s.item, { backgroundColor: colors.primaryContainer }]}
              >
                <View style={s.itemRow}>
                  <Glyph size={24} color={colors.onPrimaryContainer} />
                  <Text
                    variant="titleMedium"
                    style={{ color: colors.onPrimaryContainer }}
                  >
                    {label}
                  </Text>
                </View>
              </TouchableRipple>
            </Rise>
          ))}
        </View>
      )}
      <FAB
        customSize={FAB_SIZE}
        icon={open ? X : Plus}
        accessibilityLabel={
          open ? 'Đóng menu ghi giao dịch' : 'Mở menu ghi giao dịch'
        }
        onPress={() => setOpen(!open)}
        color={open ? colors.onPrimary : colors.onPrimaryContainer}
        style={[
          s.fab,
          open && {
            backgroundColor: colors.primary,
            borderRadius: FAB_SIZE / 2,
          },
        ]}
      />
    </View>
  );
}

const s = StyleSheet.create({
  // M3's navigation bar a size larger: 88dp, 28dp icons and 14sp labels.
  bar: { flexDirection: 'row' },
  tab: { flex: 1, height: 88, borderRadius: 24 },
  tabBody: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
  indicator: { borderRadius: 18 },
  icon: {
    width: 68,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rail: { width: 80 },
  drawer: { width: 360 },
  menuRoot: { justifyContent: 'flex-end', alignItems: 'flex-end', padding: 16 },
  // Without a navigation bar the FAB sits above the system gesture area.
  wide: { paddingBottom: 24 },
  items: { alignItems: 'flex-end', gap: 4, marginBottom: 8 },
  item: { height: 56, borderRadius: 28, justifyContent: 'center' },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 20,
    paddingRight: 24,
  },
  fab: { borderRadius: 20 },
});
