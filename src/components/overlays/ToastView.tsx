import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, RemoveCircle, X } from '../icons/icons';
import { useAppTheme, center, row } from '../../theme';
import { toast } from '../../theme/colors';
import { Rise } from '../motion/Rise';
import { T } from '../text/T';
import { Tap } from '../buttons/Tap';
import type { Toast } from './types';

export function ToastView({
  title,
  message,
  tone,
  above,
  close,
}: Toast & { above: number; close: () => void }) {
  const { colors, dark } = useAppTheme();
  const Glyph = tone === 'success' ? Check : RemoveCircle;
  const { bottom } = useSafeAreaInsets();
  return (
    <Rise from={24} style={[s.snackLayer, { bottom: bottom + above + 16 }]}>
      <View
        accessibilityLiveRegion="polite"
        style={[s.snack, { backgroundColor: colors.inverseSurface }]}
      >
        {tone !== 'info' && (
          <Glyph size={24} color={toast[tone][dark ? 'dark' : 'light']} />
        )}
        <View style={s.snackCopy}>
          <T size={15} bold={!!message} color={colors.inverseOnSurface}>
            {title}
          </T>
          {!!message && (
            <T size={15} color={colors.inverseOnSurface}>
              {message}
            </T>
          )}
        </View>
        {!!message && (
          <Tap label="Đóng thông báo" onPress={close} style={s.snackClose}>
            <X size={20} color={colors.inversePrimary} />
          </Tap>
        )}
      </View>
    </Rise>
  );
}

const s = StyleSheet.create({
  snackLayer: { position: 'absolute', left: 16, right: 16, zIndex: 20 },
  snack: {
    ...row,
    gap: 12,
    minHeight: 48,
    paddingLeft: 16,
    borderRadius: 4,
    elevation: 6,
  },
  snackCopy: { flex: 1, gap: 2, paddingVertical: 14, paddingRight: 12 },
  snackClose: { ...center, width: 48, height: 48, borderRadius: 24 },
});
