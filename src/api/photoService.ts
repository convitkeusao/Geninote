import { NativeModules } from 'react-native';

const native = () => NativeModules.FinanceDevice;

export const dropPhotos = (uris: Iterable<string>) => {
  for (const uri of uris) native()?.deleteAttachment(uri);
};
