import React from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboard } from '../../hooks/useKeyboard';
import { useWindowClass } from '../../hooks/useWindowClass';
import { FormScroll } from './FormScroll';
import { KeyboardRoom } from './KeyboardRoom';
import { Header, type HeaderAction } from '../layout/Header';
import { Button } from '../buttons/Button';

/** Every form: a title with X, the fields, and "Lưu" at the bottom. */
export function Form({
  title,
  back,
  ready,
  save,
  actions,
  children,
}: {
  title: string;
  back: () => void;
  /** False while there is no amount yet. */
  ready: boolean;
  save: () => void;
  actions?: HeaderAction[];
  children: React.ReactNode;
}) {
  // The button moves down to it.
  const keyboard = useKeyboard();
  const compact = useWindowClass() === 'compact';
  const { top, bottom } = useSafeAreaInsets();
  return (
    <KeyboardRoom above={top} style={[s.grow, !compact && s.roomy]}>
      <View style={s.width}>
        <Header title={title} back={back} closing actions={actions} />
      </View>
      <FormScroll contentStyle={[s.width, s.page]}>{children}</FormScroll>
      <View
        style={[
          s.width,
          s.footer,
          { paddingBottom: keyboard ? 16 : bottom + 24 },
        ]}
      >
        <Button
          kind="strong"
          title="Lưu"
          off={!ready}
          style={keyboard && s.low}
          onPress={() => {
            Keyboard.dismiss();
            save();
          }}
        />
      </View>
    </KeyboardRoom>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  // As on the pages: 24 from the edge of a wide window.
  roomy: { paddingHorizontal: 8 },
  width: { width: '100%', maxWidth: 672, alignSelf: 'center' },
  footer: {
    paddingTop: 8,
    paddingHorizontal: 16,
  },
  // Leaves more of the form to see while typing.
  low: { minHeight: 52 },
  page: {
    gap: 16,
    paddingBottom: 16,
  },
});
