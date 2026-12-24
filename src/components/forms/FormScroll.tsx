import React, { useRef } from 'react';
import {
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

/** A form that scrolls the field being typed in clear of the bottom edge. */
export function FormScroll({
  contentStyle,
  children,
}: {
  contentStyle?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const box = useRef<View>(null);
  const scroll = useRef<ScrollView>(null);
  const offset = useRef(0);
  const reveal = () =>
    TextInput.State.currentlyFocusedInput()?.measureInWindow((_x, y, _w, h) =>
      box.current?.measureInWindow((_bx, top, _bw, height) => {
        const hidden = y + h + 24 - (top + height);
        if (hidden > 0)
          scroll.current?.scrollTo({ y: offset.current + hidden });
      }),
    );
  return (
    // The box shrinks when the keyboard opens; a tap on another field while
    // it is open only moves the focus.
    <View ref={box} collapsable={false} style={s.form} onLayout={reveal}>
      <ScrollView
        ref={scroll}
        onFocus={() => requestAnimationFrame(reveal)}
        onScroll={e => {
          offset.current = e.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={contentStyle}
      >
        {children}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  form: { flex: 1 },
});
