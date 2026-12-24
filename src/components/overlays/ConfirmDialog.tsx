import React from 'react';
import { StyleSheet, View } from 'react-native';
import Dialog from './Dialog';
import type { Mark } from '../media/RoundIcon';
import { RoundIcon } from '../media/RoundIcon';
import { useAppTheme } from '../../theme';
import { T } from '../text/T';
import { Button } from '../buttons/Button';

/** A question under its icon, with a red button when something is deleted. */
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
          <Button kind="text" title={stay} onPress={cancel} />
          <Button
            kind={danger ? 'danger' : 'text'}
            title={action}
            onPress={confirm}
            style={danger && s.delete}
          />
        </>
      }
    >
      {!!message && (
        <View style={s.message}>
          <T mid size={14} color={colors.onSurfaceVariant}>
            {message}
          </T>
        </View>
      )}
    </Dialog>
  );
}
const s = StyleSheet.create({
  message: { paddingHorizontal: 24 },
  delete: { marginLeft: 8, marginRight: 12 },
});
