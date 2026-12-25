import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { driveService, type DriveState } from '../api/driveService';
import { BACKUP_DELAY_MS } from '../constants';
import type { Data } from '../utils';

const none: DriveState = {
  account: null,
  name: null,
  last: 0,
  expired: false,
};

export function useDrive(data?: Data) {
  const [state, setState] = useState(none);
  const [busy, setBusy] = useState(false);
  const available = driveService.available();
  const refresh = useCallback(async () => {
    if (driveService.available()) setState(await driveService.state());
  }, []);
  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  const { account } = state;
  useEffect(() => {
    if (!account || !data?.ready) return;
    let failed = false;
    const run = () => {
      failed = false;
      driveService.backup(data, true).then(setState, () => {
        failed = true;
        refresh().catch(() => {});
      });
    };
    const timer = setTimeout(run, BACKUP_DELAY_MS);
    const sub = AppState.addEventListener('change', now => {
      if (now === 'active' && failed) run();
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [account, data, refresh]);

  const during = useCallback(
    async <V>(job: () => Promise<V>) => {
      setBusy(true);
      try {
        return await job();
      } finally {
        setBusy(false);
        refresh().catch(() => {});
      }
    },
    [refresh],
  );
  const backups = useCallback(() => during(driveService.backups), [during]);
  return {
    ...state,
    available,
    busy,
    connect: () => during(driveService.connect),
    backups,
    remove: (id: string) => during(() => driveService.remove(id)),
    read: (id: string) => during(() => driveService.read(id)),
    backup: (value: Data) => during(() => driveService.backup(value, false)),
    disconnect: () => during(driveService.disconnect),
  };
}
