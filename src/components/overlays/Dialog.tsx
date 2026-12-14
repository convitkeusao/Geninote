import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import Rise from './Rise';
import { T } from '../ui/T';
import { useAppTheme } from '../../theme';
import { scrim } from '../../theme/colors';

/** Material dialog: centred, 28dp corners, actions at the lower right. */
export default function Dialog({
  title,
  headline,
  icon,
  close,
  actions,
  children,
}: {
  title: string;
  /** Large line under a small title, as in the date picker. */
  headline?: string;
  /** Above a centred title. */
  icon?: React.ReactNode;
  close: () => void;
  actions: React.ReactNode;
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[StyleSheet.absoluteFill, s.layer]} accessibilityViewIsModal>
      <Rise from={0} style={StyleSheet.absoluteFill}>
        <Pressable
          style={[StyleSheet.absoluteFill, s.scrim]}
          accessibilityLabel="Đóng hộp thoại"
          onPress={close}
        />
      </Rise>
      <Rise
        from={16}
        style={[s.dialog, { backgroundColor: colors.surfaceContainerHigh }]}
      >
        <View style={[s.title, !!icon && s.centred]}>
          {icon}
          {icon ? (
            <Text
              variant="headlineSmall"
              style={[s.middle, { color: colors.onSurface }]}
            >
              {title}
            </Text>
          ) : (
            <T
              size={headline ? 15 : 22}
              color={headline ? colors.onSurfaceVariant : colors.onSurface}
              bold={!headline}
            >
              {title}
            </T>
          )}
          {!!headline && (
            <T bold size={22}>
              {headline}
            </T>
          )}
        </View>
        {children}
        <View style={s.actions}>{actions}</View>
      </Rise>
    </View>
  );
}
const s = StyleSheet.create({
  layer: { zIndex: 10, justifyContent: 'center', padding: 24 },
  scrim: { backgroundColor: scrim },
  dialog: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    borderRadius: 28,
    paddingTop: 24,
    paddingBottom: 12,
    gap: 16,
    elevation: 6,
  },
  title: { paddingHorizontal: 24, gap: 8 },
  middle: { textAlign: 'center' },
  centred: { alignItems: 'center', gap: 16 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
  },
});
