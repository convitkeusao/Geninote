import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Fade } from '../motion/Fade';
import { T } from '../text/T';
import { useAppTheme } from '../../theme';
import { scrim } from '../../theme/colors';
import { Text } from '../text/Text';

/** Material dialog: centred, 28dp corners, actions at the lower right, or as wide as it under an icon. */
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
      <Fade style={StyleSheet.absoluteFill}>
        <Pressable
          style={[StyleSheet.absoluteFill, s.scrim]}
          accessibilityLabel="Đóng hộp thoại"
          onPress={close}
        />
      </Fade>
      <Fade style={[s.dialog, { backgroundColor: colors.surface }]}>
        <View style={[s.title, !!icon && s.centred]}>
          {icon}
          {!!headline && (
            <T size={14} color={colors.onSurfaceVariant}>
              {title}
            </T>
          )}
          <Text
            variant="headlineSmall"
            style={[!!icon && s.middle, { color: colors.onSurface }]}
          >
            {headline ?? title}
          </Text>
        </View>
        {children}
        <View style={[s.actions, !!icon && s.wide]}>{actions}</View>
      </Fade>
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
    paddingBottom: 16,
    gap: 16,
  },
  title: { paddingHorizontal: 24, gap: 8 },
  middle: { textAlign: 'center' },
  centred: { alignItems: 'center', gap: 16 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
  },
  wide: { gap: 8, paddingTop: 8, paddingHorizontal: 24, paddingBottom: 8 },
});
