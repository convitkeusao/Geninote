/** "Các bản sao lưu": what is on Google Drive, to restore or delete. Not in Figma yet. */
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button } from 'react-native-paper';
import { CloudDone } from '../../../components/icons/icons';
import { EmptyState } from '../../../components/ui/EmptyState';
import { LinkGroup } from '../../../components/ui/LinkGroup';
import { PageHeader } from '../../../components/ui/PageHeader';
import { choose, confirm, notify } from '../../../components/overlays/Overlays';
import {
  backupSize,
  backupTime,
  driveProblem,
  type DriveBackup,
} from '../../../services/drive';

export default function Backups(p: {
  load: () => Promise<DriveBackup[]>;
  /** Time of this phone's last backup: a new one loads the list again. */
  last: number;
  busy: boolean;
  restore: (backup: DriveBackup) => void;
  remove: (id: string) => Promise<unknown>;
  back: () => void;
}) {
  const { load, last } = p;
  const [list, setList] = useState<DriveBackup[]>();
  const [problem, setProblem] = useState<string>();
  const refresh = useCallback(
    () =>
      load().then(
        found => {
          setList(found);
          setProblem(undefined);
        },
        error =>
          setProblem(driveProblem(error)?.[0] ?? 'Chưa mở được Google Drive'),
      ),
    [load],
  );
  useEffect(() => {
    void refresh();
  }, [refresh, last]);

  const askDelete = (b: DriveBackup) =>
    confirm({
      title: 'Xóa bản sao lưu?',
      message:
        'Bản ' +
        backupTime(b.time) +
        ' (' +
        backupSize(b) +
        ') sẽ bị xóa khỏi Google Drive và không lấy lại được.',
      action: 'Xóa',
      danger: true,
      on: () => {
        p.remove(b.id).then(
          () => {
            notify('Đã xóa bản sao lưu', undefined, 'success');
            void refresh();
          },
          error => {
            const why = driveProblem(error);
            if (why) notify(...why);
          },
        );
      },
    });
  const row = (b: DriveBackup) => ({
    icon: CloudDone,
    title: backupTime(b.time),
    detail: (b.own || !b.device ? '' : b.device + ' · ') + backupSize(b),
    onPress: p.busy
      ? undefined
      : () =>
          choose({
            title: backupTime(b.time),
            items: [
              { value: 'restore', title: 'Khôi phục bản này' },
              { value: 'delete', title: 'Xóa bản này' },
            ],
            set: what => (what === 'restore' ? p.restore(b) : askDelete(b)),
          }),
  });
  const groups = [
    { title: 'Máy này', rows: (list ?? []).filter(b => b.own).map(row) },
    {
      title: 'Máy khác hoặc lần cài trước',
      rows: (list ?? []).filter(b => !b.own).map(row),
    },
  ];
  return (
    <>
      <PageHeader title="Các bản sao lưu" back={p.back} />
      {list?.length ? (
        groups.map(
          group =>
            !!group.rows.length && <LinkGroup key={group.title} {...group} />,
        )
      ) : problem ? (
        <>
          <EmptyState title={problem} hint="Kiểm tra mạng rồi thử lại." />
          <Button
            mode="contained"
            disabled={p.busy}
            onPress={() => void refresh()}
            style={s.retry}
            children="Thử lại"
          />
        </>
      ) : list ? (
        <EmptyState
          alone
          title="Chưa có bản sao lưu nào"
          hint="App tự sao lưu sau mỗi thay đổi."
        />
      ) : (
        <View style={s.wait}>
          <ActivityIndicator accessibilityLabel="Đang tải" />
        </View>
      )}
    </>
  );
}

const s = StyleSheet.create({
  wait: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  retry: { alignSelf: 'center' },
});
