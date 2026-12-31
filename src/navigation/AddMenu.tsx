import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FadeIn, PressableBase, Text } from '../components/common';
import {
  ArrowDown,
  Coins,
  CreditCard,
  Plus,
  ArrowUp,
  X,
  type AppIcon,
} from '../components/common/icons/icons';
import { useWindowClass } from '../hooks/useWindowClass';
import { center, componentSize, row, useAppTheme } from '../theme';
import { fabPlace } from './TabBar';

export function AddMenu({
  open,
  setOpen,
  add,
  debt,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (kind: 'expense' | 'income') => void;
  debt: (kind: 'debt' | 'lent') => void;
}) {
  const { colors } = useAppTheme();
  const { bottom } = useSafeAreaInsets();
  const size = useWindowClass();
  const compact = size === 'compact';
  const items: [string, AppIcon, () => void][] = [
    ['Ghi khoản chi', ArrowUp, () => add('expense')],
    ['Ghi khoản thu', ArrowDown, () => add('income')],
    ['Ghi đi vay', CreditCard, () => debt('debt')],
    ['Ghi cho vay', Coins, () => debt('lent')],
  ];
  const Glyph = open ? X : Plus;
  const ground = { backgroundColor: open ? colors.primary : colors.selection };
  const ink = open ? colors.onPrimary : colors.onSelection;
  return (
    <View
      pointerEvents="box-none"
      style={[
        StyleSheet.absoluteFill,
        compact
          ? [s.low, { paddingBottom: 16 + bottom + componentSize.tabBar }]
          : [
              s.high,
              {
                paddingTop: fabPlace[size].top,
                paddingLeft: fabPlace[size].left,
              },
            ],
      ]}
    >
      {open && (
        <FadeIn style={StyleSheet.absoluteFill}>
          <Pressable
            accessibilityLabel="Đóng menu ghi giao dịch"
            onPress={() => setOpen(false)}
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: colors.splash + 'EB' },
            ]}
          />
        </FadeIn>
      )}
      <PressableBase
        accessibilityRole="button"
        accessibilityLabel={
          open ? 'Đóng menu ghi giao dịch' : 'Mở menu ghi giao dịch'
        }
        onPress={() => setOpen(!open)}
        style={[s.fab, open && s.round, ground]}
      >
        <Glyph size={24} color={ink} />
      </PressableBase>
      {open && (
        <FadeIn style={[compact ? s.low : s.high, s.items]}>
          {items.map(([label, Icon, run]) => (
            <PressableBase
              key={label}
              accessibilityRole="button"
              onPress={() => {
                setOpen(false);
                run();
              }}
              style={[s.item, { backgroundColor: colors.hero }]}
            >
              <Icon size={24} color={colors.onSelection} />
              <Text
                variant="titleMedium"
                textBreakStrategy="simple"
                style={{ color: colors.onSelection }}
              >
                {label}
              </Text>
            </PressableBase>
          ))}
        </FadeIn>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  low: {
    flexDirection: 'column-reverse',
    alignItems: 'flex-end',
    paddingRight: 16,
  },
  high: { alignItems: 'flex-start' },
  items: { gap: 4, marginVertical: 8, paddingRight: 0 },
  item: {
    ...row,
    height: 56,
    borderRadius: 28,
    paddingLeft: 20,
    paddingRight: 24,
  },
  round: { borderRadius: componentSize.fab / 2 },
  fab: {
    ...center,
    width: componentSize.fab,
    height: componentSize.fab,
    borderRadius: 16,
  },
});
