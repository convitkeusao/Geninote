/** "Cài đặt": the app's own links, out of "04 · Cá nhân". Not in Figma yet. */
import React from 'react';
import {
  Backup,
  CircleHelp,
  LockKeyhole,
  Palette,
} from '../../../components/icons/icons';
import { LinkGroup } from '../../../components/ui/LinkGroup';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Toggle } from '../../../components/ui/Toggle';

export default function Settings(p: {
  theme: string;
  chooseTheme: () => void;
  /** Missing when this phone has no screen lock to rely on. */
  pin?: { on: boolean; toggle: () => void };
  /** Left out while there is no backup. */
  backup?: string;
  go: (page: 'Dữ liệu' | 'Trợ giúp & giới thiệu') => void;
  back: () => void;
}) {
  return (
    <>
      <PageHeader title="Cài đặt" back={p.back} />
      <LinkGroup
        title="Ứng dụng"
        rows={[
          {
            icon: Palette,
            title: 'Giao diện',
            detail: p.theme,
            onPress: p.chooseTheme,
          },
          ...(p.pin
            ? [
                {
                  icon: LockKeyhole,
                  title: 'Khóa bằng mã PIN',
                  onPress: p.pin.toggle,
                  end: (
                    <Toggle
                      label="Khóa bằng mã PIN"
                      value={p.pin.on}
                      onValueChange={p.pin.toggle}
                    />
                  ),
                },
              ]
            : []),
          {
            icon: Backup,
            title: 'Dữ liệu & sao lưu',
            detail: p.backup,
            onPress: () => p.go('Dữ liệu'),
          },
          {
            icon: CircleHelp,
            title: 'Trợ giúp & giới thiệu',
            onPress: () => p.go('Trợ giúp & giới thiệu'),
          },
        ]}
      />
    </>
  );
}
