import React, { useEffect, useState } from 'react';
import { Image, NativeModules, type ImageProps } from 'react-native';
import { EmptyState } from '../../../components';

/**
 * The photo of a receipt. It is kept encrypted, so Android decrypts it to show it.
 * Photos are not part of a backup, so another phone has none.
 */
export function ReceiptImage({
  uri,
  ...props
}: { uri: string } & Omit<ImageProps, 'source'>) {
  const [shown, show] = useState<string>();
  const [lost, lose] = useState(false);
  useEffect(() => {
    let live = true;
    lose(false);
    NativeModules.FinanceDevice?.readAttachment(uri)
      .then((picture: string) => live && show(picture))
      .catch(() => live && lose(true));
    return () => {
      live = false;
    };
  }, [uri]);
  if (lost) return <EmptyState title="Ảnh không có trên máy này" />;
  return <Image {...props} source={shown ? { uri: shown } : undefined} />;
}
