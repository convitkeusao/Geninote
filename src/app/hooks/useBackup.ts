import { useState } from 'react';
import { confirm, notify } from '../../components/overlays/Overlays';
import type { Data } from '../../domain/domain';
import { parseRestoredFinanceData } from '../../domain/finance';
import {
  backupSize,
  backupTime,
  driveProblem,
  useDrive,
  type DriveBackup,
} from '../../services/drive';

/** Runs a Google Drive action and says so when it fails. */
async function onDrive(job: () => Promise<void>) {
  try {
    await job();
  } catch (error) {
    const problem = driveProblem(error);
    if (problem) notify(...problem);
  }
}

/** Google Drive as the screens use it: linking, backing up and restoring. */
export function useBackup(
  data: Data,
  /** Puts a backup in place of the data. */
  replace: (restored: Data) => Promise<void>,
  /** After signing in on the welcome screens without finding a backup. */
  signedIn: () => void,
) {
  const drive = useDrive(data);
  // An older backup found while signing in on the welcome screens.
  const [found, setFound] = useState<DriveBackup>();

  const read = async (id: string) => {
    const text = await drive.read(id);
    try {
      return parseRestoredFinanceData(text);
    } catch {
      notify('Bản sao lưu bị hỏng', 'Hãy chọn một bản khác.');
    }
  };
  const askRestore = (chosen: DriveBackup, title: string) =>
    confirm({
      title,
      message:
        'Thay dữ liệu hiện tại bằng bản ' +
        backupTime(chosen.time) +
        ' (' +
        backupSize(chosen) +
        ').',
      action: 'Khôi phục',
      on: () => {
        void onDrive(async () => {
          const restored = await read(chosen.id);
          if (restored) await replace(restored);
        });
      },
    });
  return {
    drive,
    found,
    setFound,
    askRestore,
    signIn: () =>
      onDrive(async () => {
        const [latest] = await drive.connect();
        if (latest) setFound(latest);
        else {
          notify('Đã kết nối Google Drive', undefined, 'success');
          signedIn();
        }
      }),
    restoreFound: () =>
      onDrive(async () => {
        const restored = found && (await read(found.id));
        setFound(undefined);
        if (restored) await replace(restored);
      }),
    backupNow: () =>
      onDrive(async () => {
        await drive.backup(data);
        notify('Đã sao lưu lên Google Drive', undefined, 'success');
      }),
    connect: () =>
      onDrive(async () => {
        const older = (await drive.connect()).find(b => !b.own);
        await drive.backup(data);
        if (older) askRestore(older, 'Tìm thấy dữ liệu cũ');
        else notify('Đã kết nối và sao lưu', undefined, 'success');
      }),
    disconnect: () =>
      confirm({
        title: 'Hủy liên kết Google?',
        message:
          'App sẽ ngừng tự sao lưu. Các bản đã sao lưu vẫn còn trên Drive.',
        action: 'Hủy liên kết',
        on: () => {
          void onDrive(async () => {
            await drive.disconnect();
          });
        },
      }),
  };
}
