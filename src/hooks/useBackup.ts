import { useState } from 'react';
import { CloudDone, HistoryIcon } from '../components/common/icons/icons';
import {
  confirm,
  notify,
  notifyDone,
} from '../components/common/overlays/OverlayHost';
import type { Data } from '../utils';
import { parseRestoredFinanceData } from '../utils/financeData';
import {
  backupSize,
  backupTime,
  driveProblem,
  type DriveBackup,
} from '../api/driveService';
import { useDrive } from './useDrive';

async function onDrive(job: () => Promise<void>) {
  try {
    await job();
  } catch (error) {
    const problem = driveProblem(error);
    if (problem) notify(...problem);
  }
}

export function useBackup(
  data: Data,
  replace: (restored: Data) => Promise<void>,
  signedIn: () => void,
) {
  const drive = useDrive(data);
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
      look: { icon: HistoryIcon },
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
          notifyDone('Đã kết nối Google Drive');
          signedIn();
        }
      }),
    restoreFound: () =>
      onDrive(async () => {
        const restored = found && (await read(found.id));
        if (restored) await replace(restored);
        setFound(undefined);
      }),
    backupNow: () =>
      onDrive(async () => {
        await drive.backup(data);
        notifyDone('Đã sao lưu lên Google Drive');
      }),
    connect: () =>
      onDrive(async () => {
        const older = (await drive.connect()).find(b => !b.own);
        await drive.backup(data);
        if (older) askRestore(older, 'Tìm thấy dữ liệu cũ');
        else notifyDone('Đã kết nối và sao lưu');
      }),
    disconnect: () =>
      confirm({
        title: 'Hủy liên kết Google?',
        look: { icon: CloudDone },
        message:
          'App sẽ ngừng tự sao lưu. Các bản đã sao lưu vẫn còn trên Drive.',
        action: 'Hủy liên kết',
        stay: 'Giữ lại',
        on: () => {
          void onDrive(async () => {
            await drive.disconnect();
          });
        },
      }),
  };
}
