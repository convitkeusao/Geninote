import React from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboard } from '../../../hooks/useKeyboard';
import { useWindowClass } from '../../../hooks/useWindowClass';
import { FormScroll } from './FormScroll';
import { KeyboardSpacer } from './KeyboardSpacer';
import { Header, type HeaderAction } from '../layout/Header';
import { Button } from '../buttons/Button';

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
  ready: boolean;
  save: () => void;
  actions?: HeaderAction[];
  children: React.ReactNode;
}) {
  const keyboard = useKeyboard();
  const compact = useWindowClass() === 'compact';
  const { top, bottom } = useSafeAreaInsets();
  return (
    <KeyboardSpacer above={top} style={[s.grow, !compact && s.roomy]}>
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
          style={[s.save, keyboard && s.low]}
          onPress={() => {
            Keyboard.dismiss();
            save();
          }}
        />
      </View>
    </KeyboardSpacer>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  roomy: { paddingHorizontal: 8 },
  width: { width: '100%', maxWidth: 672, alignSelf: 'center' },
  footer: {
    paddingTop: 8,
    paddingHorizontal: 16,
  },
  save: { minHeight: 56, borderRadius: 28 },
  low: { minHeight: 52 },
  page: {
    gap: 12,
    paddingBottom: 16,
  },
});
