import React from 'react';
import { StyleSheet } from 'react-native';
import { blockGap } from '../../theme';
import { PressableBase } from '../common';
import { ReceiptImage } from './ReceiptImage';

export function AttachedPhoto({
  uri,
  open,
}: {
  uri?: string;
  open: (uri: string) => void;
}) {
  if (!uri || uri.endsWith('.pdf')) return null;
  return (
    <PressableBase
      onPress={() => open(uri)}
      accessibilityRole="button"
      accessibilityLabel="Xem ảnh đính kèm"
      style={s.photo}
    >
      <ReceiptImage uri={uri} style={s.image} resizeMode="cover" />
    </PressableBase>
  );
}

const s = StyleSheet.create({
  photo: {
    marginVertical: blockGap / 2,
    marginHorizontal: 16,
    borderRadius: 24,
  },
  image: { width: '100%', height: 220, borderRadius: 24 },
});
