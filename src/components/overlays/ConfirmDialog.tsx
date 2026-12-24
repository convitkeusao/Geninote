import React from 'react';
import { StyleSheet, View } from 'react-native';
import Dialog from './Dialog';
import type { Mark } from '../media/RoundIcon';
import { RoundIcon } from '../media/RoundIcon';
import { useAppTheme } from '../../theme';
import { T } from '../text/T';
import { Button } from '../buttons/Button';

/** A question under its icon and two wide buttons; the second is red when something is deleted. */
export default function ConfirmDialog({
  title,
  look,
  message,
  action = 'Xóa',
  stay = 'Hủy',
  danger = false,
  cancel,
  confirm,
}: {
  title: string;
  look: Mark;
  message?: string;
  action?: string;
  stay?: string;
  danger?: boolean;
  cancel: () => void;
  confirm: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <Dialog
      title={title}
      close={cancel}
      icon={<RoundIcon {...look} size={48} />}
      actions={
        <>
          <Button
            big
            kind="text"
            title={stay}
            onPress={cancel}
            style={[s.button, { backgroundColor: colors.iconGround }]}
          />
          <Button
            big
            kind={danger ? 'danger' : 'main'}
            title={action}
            onPress={confirm}
            style={s.button}
          />
        </>
      }
    >
      {!!message && (
        <View style={s.message}>
          <T mid color={colors.onSurfaceVariant}>
            {message}
          </T>
        </View>
      )}
    </Dialog>
  );
}
const s = StyleSheet.create({
  message: { paddingHorizontal: 24 },
  button: { flex: 1, minHeight: 52, borderRadius: 26, paddingHorizontal: 12 },
});
