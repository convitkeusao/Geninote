import React from 'react';
import { Profile } from '../../features/profile';
import { backupTime } from '../../services/drive';
import type { AppModel } from '../hooks/useAppModel';

function driveDetail(drive: AppModel['backup']['drive']) {
  if (drive.busy) return 'Đang xử lý…';
  if (drive.expired) return 'Cần đăng nhập lại';
  if (drive.last) return 'Lần gần nhất: ' + backupTime(drive.last);
  return 'Chưa sao lưu lần nào';
}

/** Hồ sơ: the linked Google account and its backups. */
export function ProfilePage({ app }: { app: AppModel }) {
  const { d, back, go, backup } = app;
  const { drive } = backup;
  return (
    <Profile
      name={d.profileName || drive.name || undefined}
      back={back}
      google={
        drive.available
          ? {
              account: drive.account,
              detail: driveDetail(drive),
              busy: drive.busy,
              connect: () => void backup.connect(),
              backup: () => void backup.backupNow(),
              backups: () => go('Các bản sao lưu'),
              disconnect: backup.disconnect,
            }
          : undefined
      }
      photos={d.entries.some(e => e.attachment)}
    />
  );
}
