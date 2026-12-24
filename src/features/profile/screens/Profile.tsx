/** "Hồ sơ", laid out like Google's own account page: the account and its backups. */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Avatar,
  Button,
  Card,
  DriveLogo,
  GoogleButton,
  Header,
  Legal,
  PageScroll,
  Text,
} from '../../../components';
import { X } from '../../../components/icons/icons';
import { useAppTheme } from '../../../theme';

export default function Profile(p: {
  name?: string;
  /** Undefined when this phone cannot reach Google. */
  google?: {
    account: string | null;
    /** "Lần gần nhất: …" */
    detail: string;
    busy: boolean;
    connect: () => void;
    backup: () => void;
    /** Opens the list of backups. */
    backups: () => void;
    disconnect: () => void;
  };
  /** Some entries still have a photo from when photos could be added. */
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
      <Header actions={[{ icon: X, label: 'Đóng', onPress: p.back }]} />
      <PageScroll>
        <Card>
          <View style={s.person}>
            <Avatar name={p.name || account || ''} size={64} />
            <View style={s.words}>
              <Text variant="headlineSmall" numberOfLines={2} style={ink}>
                {account ? p.name || 'Tài khoản Google' : 'Chưa liên kết'}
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
              title="Hủy liên kết"
              off={google.busy}
              onPress={google.disconnect}
              style={s.unlink}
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
        <Legal style={s.legal} />
      </PageScroll>
    </>
  );
}

const s = StyleSheet.create({
  person: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  words: { flex: 1 },
  unlink: { minHeight: 56, borderRadius: 28 },
  drive: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  // The words end where the button above ends.
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    marginRight: -12,
    marginBottom: -8,
  },
  legal: { marginTop: 'auto', paddingTop: 32 },
});
