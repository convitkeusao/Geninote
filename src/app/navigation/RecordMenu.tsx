import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fade, Press, Text } from '../../components';
import {
  ArrowDown,
  ArrowUp,
  Handshake,
  Plus,
  X,
  type AppIcon,
} from '../../components/icons/icons';
import { useWindowClass } from '../../hooks/useWindowClass';
import { center, componentSize, row, useAppTheme } from '../../theme';
import { recordButton } from '../../theme/colors';
import { fabPlace } from './TabBar';

/**
 * The + button of Tổng quan and Giao dịch: above the bottom bar, or on the rail or drawer of a
 * wide window. Open, it closes what it opened, and everything behind fades, the bar included.
 */
export function RecordMenu({
  open,
  setOpen,
  add,
  debt,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (kind: 'expense' | 'income') => void;
  debt: () => void;
}) {
  const { colors } = useAppTheme();
  const { bottom } = useSafeAreaInsets();
  const size = useWindowClass();
  const compact = size === 'compact';
  // Nearest to the button what is used most.
  const items: [string, AppIcon, () => void][] = [
    ['Ghi khoản chi', ArrowUp, () => add('expense')],
    ['Ghi khoản thu', ArrowDown, () => add('income')],
    ['Ghi khoản nợ', Handshake, debt],
  ];
  const Glyph = open ? X : Plus;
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
        <Fade style={StyleSheet.absoluteFill}>
          <Pressable
            accessibilityLabel="Đóng menu ghi giao dịch"
            onPress={() => setOpen(false)}
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: colors.splash + 'EB' },
            ]}
          />
        </Fade>
      )}
      <Press
        accessibilityRole="button"
        accessibilityLabel={
          open ? 'Đóng menu ghi giao dịch' : 'Mở menu ghi giao dịch'
        }
        onPress={() => setOpen(!open)}
        style={[s.fab, open && s.close]}
      >
        <Glyph
          size={24}
          color={open ? recordButton.closeInk : recordButton.ink}
        />
      </Press>
      {open && (
        <Fade style={[compact ? s.low : s.high, s.items]}>
          {items.map(([label, Icon, run]) => (
            <Press
              key={label}
              accessibilityRole="button"
              onPress={() => {
                setOpen(false);
                run();
              }}
              style={s.item}
            >
              <Icon size={24} color={recordButton.ink} />
              <Text
                variant="titleMedium"
                // Else Android may drop the last word when the text is enlarged.
                textBreakStrategy="simple"
                style={{ color: recordButton.ink }}
              >
                {label}
              </Text>
            </Press>
          ))}
        </Fade>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  // The items stand above the button, or below it.
  low: {
    flexDirection: 'column-reverse',
    alignItems: 'flex-end',
    paddingRight: 16,
  },
  high: { alignItems: 'flex-start' },
  items: { gap: 8, marginVertical: 8, paddingRight: 0 },
  item: {
    ...row,
    height: 56,
    borderRadius: 28,
    paddingLeft: 20,
    paddingRight: 24,
    backgroundColor: recordButton.fill,
  },
  fab: {
    ...center,
    width: componentSize.fab,
    height: componentSize.fab,
    borderRadius: 16,
    backgroundColor: recordButton.fill,
  },
  close: { backgroundColor: recordButton.close },
});
