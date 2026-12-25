import React, { useRef } from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FadeIn } from '../motion/FadeIn';
import { DialogText } from '../text/DialogText';
import { PressableBox } from '../buttons/PressableBox';
import { spread, useAppTheme } from '../../../theme';
import { scrim } from '../../../theme/colors';

export default function BottomSheet({
  title,
  closeLabel,
  close,
  action,
  footer,
  children,
}: {
  title: string;
  closeLabel: string;
  close: () => void;
  action?: { title: string; on: () => void };
  footer?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const { bottom } = useSafeAreaInsets();
  const drag = useRef(new Animated.Value(0)).current;
  const latest = useRef(close);
  latest.current = close;
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 6 && g.dy > Math.abs(g.dx),
      onPanResponderMove: (_, g) => drag.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        if (g.dy > 90 || g.vy > 0.8) latest.current();
        else drag.setValue(0);
      },
      onPanResponderTerminate: () => drag.setValue(0),
    }),
  ).current;
  return (
    <View style={[StyleSheet.absoluteFill, s.layer]} accessibilityViewIsModal>
      <FadeIn style={StyleSheet.absoluteFill}>
        <Pressable
          style={[StyleSheet.absoluteFill, s.scrim]}
          accessibilityLabel={closeLabel}
          onPress={close}
        />
      </FadeIn>
      <Animated.View style={[s.place, { transform: [{ translateY: drag }] }]}>
        <FadeIn
          style={[
            s.sheet,
            {
              backgroundColor: colors.surface,
              paddingBottom: bottom + 16,
            },
          ]}
        >
          <View {...pan.panHandlers} style={s.grip}>
            <View style={[s.handle, { backgroundColor: colors.outline }]} />
            <View style={[spread, s.title]}>
              <DialogText flex bold size={22}>
                {title}
              </DialogText>
              {action && (
                <PressableBox onPress={action.on} style={s.action}>
                  <DialogText bold size={14} color={colors.primary}>
                    {action.title}
                  </DialogText>
                </PressableBox>
              )}
            </View>
          </View>
          {!!children && (
            <ScrollView
              style={s.scroll}
              contentContainerStyle={s.content}
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
          )}
          {footer}
        </FadeIn>
      </Animated.View>
    </View>
  );
}
const s = StyleSheet.create({
  layer: { zIndex: 10 },
  scrim: { backgroundColor: scrim },
  place: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '86%',
  },
  sheet: {
    flexShrink: 1,
    paddingHorizontal: 16,
    gap: 12,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  grip: { paddingTop: 12, gap: 8 },
  handle: { width: 32, height: 4, borderRadius: 2, alignSelf: 'center' },
  title: { minHeight: 48 },
  action: { minHeight: 48, justifyContent: 'center', paddingLeft: 16 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { gap: 16, paddingBottom: 8 },
});
