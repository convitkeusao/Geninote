import React from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboard } from '../../hooks/useKeyboard';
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
  const { top, bottom } = useSafeAreaInsets();
  return (
    <KeyboardRoom above={top} style={s.grow}>
      <Header title={title} back={back} closing actions={actions} />
      <FormScroll contentStyle={s.page}>{children}</FormScroll>
      <View style={[s.footer, { paddingBottom: keyboard ? 16 : bottom + 40 }]}>
        <Button
          title="Lưu"
          off={!ready}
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
  footer: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingTop: 8,
    paddingHorizontal: 24,
  },
  page: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    gap: 20,
    paddingBottom: 16,
  },
});
