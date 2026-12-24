import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pop, Rise } from '../../components';
import {
  ArrowDown,
  ArrowUp,
  Handshake,
  Plus,
  X,
  type AppIcon,
} from '../../components/icons/icons';
import { useWindowClass } from '../../hooks/useWindowClass';
import { componentSize, useAppTheme } from '../../theme';
import { recordButton } from '../../theme/colors';

/**
 * The + button of Tổng quan and Giao dịch. Open, it is a small round close button under a column
 * of pills, and everything behind fades, the navigation bar included.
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
  const compact = useWindowClass() === 'compact';
  // The longest on top; nearest to the thumb what is used most.
  const items: [string, AppIcon, () => void][] = [
    ['Ghi khoản nợ', Handshake, debt],
    ['Ghi khoản thu', ArrowDown, () => add('income')],
    ['Ghi khoản chi', ArrowUp, () => add('expense')],
  ];
  return (
    <View
      pointerEvents="box-none"
      style={[
        StyleSheet.absoluteFill,
        s.menuRoot,
        // Above the navigation bar, or else the system's gesture area.
        { paddingBottom: 16 + bottom + (compact ? componentSize.tabBar : 0) },
      ]}
    >
      {open && (
        <Rise from={0} style={StyleSheet.absoluteFill}>
          <Pressable
            accessibilityLabel="Đóng menu ghi giao dịch"
            onPress={() => setOpen(false)}
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: colors.splash + 'EB' },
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
                style={s.item}
              >
                <View style={s.itemRow}>
                  <Glyph size={24} color={recordButton.ink} />
                  <Text
                    variant="titleMedium"
                    // Else Android may drop the last word when the text is enlarged.
                    textBreakStrategy="simple"
                    style={{ color: recordButton.ink }}
                  >
                    {label}
                  </Text>
                </View>
              </TouchableRipple>
            </Rise>
          ))}
        </View>
      )}
      <View style={[s.fab, open && s.close]}>
        <TouchableRipple
          borderless
          accessibilityRole="button"
          accessibilityLabel={
            open ? 'Đóng menu ghi giao dịch' : 'Mở menu ghi giao dịch'
          }
          onPress={() => setOpen(!open)}
          style={[s.fabTouch, open && s.closeTouch]}
        >
          {/* + turns into x and back. */}
          <Pop key={String(open)} turn={open ? -90 : 90}>
            {open ? (
              <X size={28} color={recordButton.closeInk} />
            ) : (
              <Plus size={34} color={recordButton.ink} />
            )}
          </Pop>
        </TouchableRipple>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  menuRoot: {
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingHorizontal: 24,
  },
  items: { alignItems: 'flex-end', gap: 4, marginBottom: 8 },
  item: {
    height: 56,
    borderRadius: 28,
    backgroundColor: recordButton.fill,
    justifyContent: 'center',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 20,
    paddingRight: 24,
  },
  fab: {
    width: componentSize.fab,
    height: componentSize.fab,
    borderRadius: 20,
    backgroundColor: recordButton.fill,
    elevation: 6,
  },
  fabTouch: {
    flex: 1,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Its top stays where the top of the + button was.
  close: {
    width: componentSize.fabClose,
    height: componentSize.fabClose,
    marginBottom: componentSize.fab - componentSize.fabClose,
    borderRadius: componentSize.fabClose / 2,
    backgroundColor: recordButton.close,
  },
  closeTouch: { borderRadius: componentSize.fabClose / 2 },
});
