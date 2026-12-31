import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, ErrorIcon, X } from '../icons/icons';
import { useAppTheme, center, row } from '../../../theme';
import { toast } from '../../../theme/colors';
import { FadeIn } from '../motion/FadeIn';
import { DialogText } from '../text/DialogText';
import { PressableBox } from '../buttons/PressableBox';
import type { Toast } from './overlayTypes';

export function ToastView({
  title,
  message,
  tone,
  close,
}: Toast & { close: () => void }) {
  const { colors, dark } = useAppTheme();
  const Glyph = tone === 'success' ? Check : ErrorIcon;
  const { top } = useSafeAreaInsets();
  return (
    <FadeIn style={[s.snackLayer, { top: top + 8 }, !message && s.through]}>
      <View
        accessibilityLiveRegion="polite"
        style={[s.snack, { backgroundColor: colors.inverseSurface }]}
      >
        {tone !== 'info' && (
          <Glyph size={24} color={toast[tone][dark ? 'dark' : 'light']} />
        )}
        <View style={s.snackCopy}>
          <DialogText
            size={14}
            bold={!!message}
            color={colors.inverseOnSurface}
          >
            {title}
          </DialogText>
          {!!message && (
            <DialogText size={14} color={colors.inverseOnSurface}>
              {message}
            </DialogText>
          )}
        </View>
        {!!message && (
          <PressableBox
            label="Đóng thông báo"
            onPress={close}
            style={s.snackClose}
          >
            <X size={24} color={colors.inversePrimary} />
          </PressableBox>
        )}
      </View>
    </FadeIn>
  );
}

const s = StyleSheet.create({
  snackLayer: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 20,
    alignItems: 'center',
  },
  through: { pointerEvents: 'none' },
  snack: {
    ...row,
    gap: 12,
    width: '100%',
    maxWidth: 640,
    minHeight: 48,
    paddingLeft: 16,
    borderRadius: 4,
  },
  snackCopy: { flex: 1, paddingVertical: 14, paddingRight: 12 },
  snackClose: { ...center, width: 48, height: 48, borderRadius: 24 },
});
