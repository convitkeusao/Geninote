import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from 'react-native-paper';
import Dialog from './Dialog';
import { Trash } from '../icons/icons';
import { useAppTheme } from '../../theme';
import { T } from '../ui/T';
import { TextButton } from '../ui/TextButton';

/** Figma 21c when something is deleted, otherwise a plain question. */
export default function ConfirmDialog({
  title,
  message,
  action = 'Xóa',
  danger = false,
  cancel,
  confirm,
}: {
  title: string;
  message?: string;
  action?: string;
  danger?: boolean;
  cancel: () => void;
  confirm: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <Dialog
      title={title}
      close={cancel}
      icon={danger && <Trash size={24} color={colors.error} />}
      actions={
        <>
          <TextButton title="Hủy" on={cancel} />
          {danger ? (
            <Button
              mode="contained"
              buttonColor={colors.error}
              textColor={colors.onError}
              style={s.delete}
              onPress={confirm}
              children={action}
            />
          ) : (
            <TextButton title={action} on={confirm} />
          )}
        </>
      }
    >
      {!!message && (
        <View style={s.message}>
          <T mid={danger} size={15} color={colors.onSurfaceVariant}>
            {message}
          </T>
        </View>
      )}
    </Dialog>
  );
}
const s = StyleSheet.create({
  message: { paddingHorizontal: 24 },
  delete: { alignSelf: 'center', marginLeft: 8, marginRight: 12 },
});
