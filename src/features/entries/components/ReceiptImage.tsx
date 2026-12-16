import React, { useEffect, useState } from 'react';
import { Image, NativeModules, type ImageProps } from 'react-native';

/** The photo of a receipt. It is kept encrypted, so Android decrypts it to show it. */
export function ReceiptImage({
  uri,
  ...props
}: { uri: string } & Omit<ImageProps, 'source'>) {
  const [shown, show] = useState<string>();
  useEffect(() => {
    let live = true;
    NativeModules.FinanceDevice?.readAttachment(uri)
      .then((picture: string) => live && show(picture))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [uri]);
  return <Image {...props} source={shown ? { uri: shown } : undefined} />;
}
