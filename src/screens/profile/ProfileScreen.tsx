import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Avatar,
  Button,
  Card,
  DriveLogo,
  GoogleButton,
  Header,
  LegalText,
  PageScroll,
  Text,
} from '../../components/common';
import { useAppTheme } from '../../theme';

export default function ProfileScreen(p: {
  name?: string;
  google?: {
    account: string | null;
    detail: string;
    busy: boolean;
    connect: () => void;
    backup: () => void;
    backups: () => void;
    disconnect: () => void;
  };
  photos: boolean;
  back: () => void;
}) {
  const { google } = p;
  const { colors } = useAppTheme();
  const ink = { color: colors.onSplash };
  const muted = { color: colors.onSplashMuted };
  const account = google?.account;
  return (
    <>
      <Header title="Hồ sơ" back={p.back} closing />
      <PageScroll>
        <Card>
          <View style={s.person}>
            <Avatar name={p.name || account || ''} size={64} />
            <View style={s.words}>
              <Text variant="headlineSmall" numberOfLines={2} style={ink}>
                {account ? p.name || 'Tài khoản Google' : 'Chưa đăng nhập'}
              </Text>
              {!!account && (
                <Text
                  variant="bodyLarge"
                  numberOfLines={1}
                  ellipsizeMode="middle"
                  style={muted}
                >
                  {account}
                </Text>
              )}
            </View>
          </View>
          {!google ? (
            <Text variant="bodyLarge" style={muted}>
              Máy này không dùng được Google Drive
            </Text>
          ) : account ? (
            <Button
              big
              kind="outline"
              title="Đăng xuất"
              off={google.busy}
              onPress={google.disconnect}
              style={s.leave}
            />
          ) : (
            <GoogleButton busy={google.busy} onPress={google.connect} />
          )}
        </Card>
        {google && !!account && (
          <Card>
            <View style={s.drive}>
              <DriveLogo size={40} />
              <View style={s.words}>
                <Text variant="titleMedium" style={ink}>
                  Sao lưu Google Drive
                </Text>
                <Text variant="bodyMedium" style={muted}>
                  {google.detail}
                </Text>
                {p.photos && (
                  <Text variant="bodyMedium" style={muted}>
                    Bản sao lưu không gồm ảnh đính kèm.
                  </Text>
                )}
              </View>
            </View>
            <View style={s.actions}>
              <Button
                kind="text"
                title="Các bản sao lưu"
                onPress={google.backups}
              />
              <Button
                kind="text"
                title="Sao lưu ngay"
                off={google.busy}
                onPress={google.backup}
              />
            </View>
          </Card>
        )}
        <LegalText style={s.legal} />
      </PageScroll>
    </>
  );
}

const s = StyleSheet.create({
  person: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  words: { flex: 1 },
  leave: { minHeight: 56, borderRadius: 28 },
  drive: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    marginRight: -12,
    marginBottom: -8,
  },
  legal: { marginTop: 'auto', paddingTop: 32 },
});
