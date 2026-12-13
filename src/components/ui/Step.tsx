import React from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FormScroll } from './FormScroll';
import { KeyboardRoom } from './KeyboardRoom';
import { PageHeader } from './PageHeader';
import { useAppTheme } from '../../theme';

/**
 * Title, the scrolling form, then "Lưu". A setup step also has "Bước n/3"
 * and "Bỏ qua"; any other form has a close button.
 */
export function Step({
  title,
  step,
  save,
  ready = true,
  skip,
  back,
  children,
}: {
  title: string;
  step?: number;
  save: () => void;
  /** False while there is no amount yet: the button is greyed out. */
  ready?: boolean;
  skip?: () => void;
  back?: () => void;
  children: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <KeyboardRoom
      above={top}
      style={[s.grow, { backgroundColor: colors.surface }]}
    >
      {back ? (
        <PageHeader title={title} back={back} closing />
      ) : (
        <View style={s.header}>
          <Text variant="titleLarge" style={s.grow}>
            {title}
          </Text>
          <Text variant="labelLarge" style={{ color: colors.onSurfaceVariant }}>
            {'Bước ' + step + '/3'}
          </Text>
        </View>
      )}
      <FormScroll contentStyle={s.body}>{children}</FormScroll>
      <View style={[s.footer, { paddingBottom: bottom + (skip ? 4 : 8) }]}>
        <Button
          mode="contained"
          disabled={!ready}
          onPress={() => {
            Keyboard.dismiss();
            save();
          }}
          contentStyle={s.big}
          labelStyle={s.label}
          children="Lưu"
        />
        {skip && (
          <Button
            mode="text"
            onPress={skip}
            contentStyle={s.medium}
            labelStyle={s.label}
            children="Bỏ qua"
          />
        )}
      </View>
    </KeyboardRoom>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 24,
    paddingRight: 20,
  },
  body: { gap: 20, paddingTop: 4, paddingHorizontal: 24, paddingBottom: 20 },
  footer: { gap: 4, paddingTop: 8, paddingHorizontal: 24 },
  big: { height: 56 },
  medium: { height: 48 },
  label: { fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
});
