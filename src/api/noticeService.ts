import { NativeModules, PermissionsAndroid, Platform } from 'react-native';
import type { Notice } from '../utils/debtNotices';

const native = () => NativeModules.FinanceNotice;

export const noticeService = {
  available: () => !!native(),
  sync: (list: Notice[], keep: string[]): Promise<null> =>
    native().sync(JSON.stringify(list), keep),
  allowed: (): Promise<boolean> => native().allowed(),
  ask: async (): Promise<boolean> => {
    if (Platform.OS === 'android' && Number(Platform.Version) >= 33)
      await PermissionsAndroid.request('android.permission.POST_NOTIFICATIONS');
    return native().allowed();
  },
  opened: (): Promise<string | null> => native().opened(),
  openSettings: () => native().openSettings(),
};
