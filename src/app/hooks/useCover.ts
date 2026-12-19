import { useEffect, useState } from 'react';
import { NativeModules } from 'react-native';
import { notify } from '../../components/overlays/Overlays';

const device = NativeModules.FinanceDevice;

/** The profile picture. Linking a Google account can bring one, so it is read again then. */
export function useCover(account: string | null, name: string | null) {
  const [cover, setCover] = useState<string>();
  useEffect(() => {
    device
      ?.getCover?.()
      .then((uri: string | null) => setCover(uri || undefined))
      .catch(() => {});
  }, [account, name]);
  async function pickCover() {
    try {
      const uri = await device.open(4);
      if (uri) setCover(uri);
    } catch {
      notify(
        'Không thể đổi ảnh đại diện',
        'Hãy thử một ảnh khác có dung lượng tối đa 32 MB.',
      );
    }
  }
  async function resetCover() {
    try {
      await device.resetCover();
      setCover(undefined);
    } catch {
      notify('Không thể khôi phục ảnh đại diện');
    }
  }
  return { cover, pickCover, resetCover };
}
