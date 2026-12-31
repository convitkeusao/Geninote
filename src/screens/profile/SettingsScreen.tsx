import React from 'react';
import { StyleSheet } from 'react-native';
import {
  Card,
  Header,
  ItemRow,
  PageScroll,
  Toggle,
  Text,
} from '../../components/common';
import {
  BellIcon,
  Clock,
  LockKeyhole,
  Palette,
} from '../../components/common/icons/icons';
import type { NoticeSettings } from '../../hooks/useNotices';
import { useAppTheme } from '../../theme';

export default function SettingsScreen(p: {
  theme: string;
  chooseTheme: () => void;
  notices?: NoticeSettings;
  pin?: { on: boolean; toggle: () => void };
  back: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <>
      <Header title="Cài đặt" back={p.back} />
      <PageScroll>
        <Card list>
          <ItemRow
            look={{ icon: Palette }}
            title="Giao diện"
            detail={p.theme}
            onPress={p.chooseTheme}
          />
          {p.pin && (
            <ItemRow
              look={{ icon: LockKeyhole }}
              title="Khóa bằng mã PIN"
              onPress={p.pin.toggle}
              end={
                <Toggle
                  label="Khóa bằng mã PIN"
                  value={p.pin.on}
                  onValueChange={p.pin.toggle}
                />
              }
            />
          )}
          {p.notices && (
            <ItemRow
              look={{ icon: BellIcon }}
              title="Nhắc trả nợ, thu nợ"
              detail={
                p.notices.blocked
                  ? 'Thông báo đang bị tắt trên thiết bị'
                  : 'Từ 3 ngày trước hạn'
              }
              late={p.notices.blocked}
              onPress={p.notices.toggle}
              end={
                <Toggle
                  label="Nhắc trả nợ, thu nợ"
                  value={p.notices.on}
                  onValueChange={p.notices.toggle}
                />
              }
            />
          )}
          {p.notices?.on && (
            <ItemRow
              look={{ icon: Clock }}
              title="Giờ nhắc"
              detail={p.notices.time}
              onPress={p.notices.chooseTime}
            />
          )}
        </Card>
        <Text
          variant="bodyMedium"
          style={[s.version, { color: colors.onSplashMuted }]}
        >
          Phiên bản 1.1.1
        </Text>
      </PageScroll>
    </>
  );
}

const s = StyleSheet.create({
  version: { marginTop: 8, marginHorizontal: 16 },
});
