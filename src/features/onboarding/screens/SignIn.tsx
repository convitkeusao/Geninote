import React from 'react';
import { StyleSheet } from 'react-native';
import { Button, Dialog, Portal, Text } from 'react-native-paper';
import { CloudDone, CloudDownload } from '../../../components/icons/icons';
import { useAppTheme } from '../../../theme';
import { GoogleButton } from '../../../components/ui/GoogleButton';
import { Stage } from '../components/Stage';
import { Block } from '../components/Block';

/** 00c2 · Đăng nhập Google, always with a way on without an account. */
export function SignIn({
  busy,
  google,
  skip,
}: {
  /** Google is being asked: the button waits, so it cannot be pressed twice. */
  busy: boolean;
  google: () => void;
  skip: () => void;
}) {
  return (
    <Stage
      gap={20}
      picture={
        <Block
          shape="Clover"
          size={260}
          icon={CloudDone}
          iconSize={104}
          tone="tertiary"
        />
      }
    >
      <Text
        variant="headlineMedium"
        // Narrow phones and large fonts shrink it instead of adding a line.
        numberOfLines={2}
        adjustsFontSizeToFit
        style={s.bold}
      >
        {'Đăng nhập Google\nđể sao lưu dữ liệu.'}
      </Text>
      <GoogleButton busy={busy} onPress={google} />
      <Button
        mode="text"
        onPress={skip}
        disabled={busy}
        style={s.skip}
        contentStyle={s.medium}
        labelStyle={s.label}
        children="Để sau"
      />
    </Stage>
  );
}

/** ĐN-1b · Tìm thấy dữ liệu cũ: shown over the sign-in screen. */
export function FoundBackup({
  when,
  size,
  busy,
  fresh,
  restore,
}: {
  when: string;
  size: string;
  busy: boolean;
  fresh: () => void;
  restore: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <Portal>
      <Dialog visible dismissable={false} style={s.dialog}>
        <Dialog.Icon icon={CloudDownload} />
        <Dialog.Title style={s.center} children="Tìm thấy dữ liệu cũ" />
        <Dialog.Content>
          <Text
            variant="bodyMedium"
            style={[s.center, { color: colors.onSurfaceVariant }]}
          >
            {'Sao lưu lúc ' + when + '\n' + size}
          </Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={fresh} disabled={busy} children="Bắt đầu mới" />
          <Button
            mode="contained"
            onPress={restore}
            loading={busy}
            disabled={busy}
            contentStyle={s.action}
            children="Khôi phục"
          />
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const s = StyleSheet.create({
  // M3/headline/medium-bold in the Figma file.
  bold: { fontWeight: '700' },
  medium: { height: 48 },
  // 8dp under the Google button: the 48dp touch area already adds room.
  skip: { marginTop: -12 },
  dialog: { width: '100%', maxWidth: 328, alignSelf: 'center' },
  center: { textAlign: 'center' },
  action: { paddingHorizontal: 12 },
  // M3/title/medium, as the Figma buttons use.
  label: { fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
});
