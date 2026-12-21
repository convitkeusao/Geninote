import React from 'react';
import { choose } from '../../components/overlays/Overlays';
import { day, pretty } from '../../domain/domain';
import { NoteImport } from '../../features/debts';
import { EditProfile } from '../../features/profile';
import { Transfer } from '../../features/wallets';
import type { AppModel } from '../hooks/useAppModel';
import type { Screen } from '../types';

const fullPages = ['Sửa hồ sơ', 'Nhập sổ nợ', 'Chuyển tiền'] as const;
type FullScreen = (typeof fullPages)[number];
/** These pages fill the whole screen and scroll by themselves. */
export const isFullPage = (screen?: Screen): screen is FullScreen =>
  fullPages.some(x => x === screen);

export function FullPage({
  app,
  screen,
}: {
  app: AppModel;
  screen: FullScreen;
}) {
  const { d, back, save, closeWith } = app;
  if (screen === 'Nhập sổ nợ')
    return (
      <NoteImport
        data={d}
        start={app.debtSide}
        back={back}
        onBack={app.setInnerBack}
        save={(value, count) =>
          void save(value, true, closeWith('Đã lưu ' + count + ' khoản nợ'))
        }
      />
    );
  if (screen === 'Chuyển tiền')
    return (
      <Transfer
        data={d}
        {...app.transferEnds}
        back={back}
        save={value => void save(value, true, closeWith('Đã chuyển tiền'))}
      />
    );
  const { cover, pickCover, resetCover, backup } = app;
  const { drive } = backup;
  return (
    <EditProfile
      name={d.profileName}
      cover={cover}
      changeCover={
        cover
          ? () =>
              choose({
                title: 'Ảnh đại diện',
                items: [
                  { value: 'new', title: 'Chọn ảnh khác' },
                  { value: 'none', title: 'Bỏ ảnh' },
                ],
                set: what => void (what === 'new' ? pickCover() : resetCover()),
              })
          : () => void pickCover()
      }
      google={
        drive.available
          ? {
              account: drive.account,
              expired: drive.expired,
              busy: drive.busy,
              detail: drive.last
                ? 'đã sao lưu ' + pretty(day(new Date(drive.last)).slice(5))
                : 'chưa sao lưu',
              connect: () => void backup.connect(),
              disconnect: backup.disconnect,
            }
          : undefined
      }
      back={back}
      save={profileName =>
        void save({ ...d, profileName }, true, app.closePage)
      }
    />
  );
}
