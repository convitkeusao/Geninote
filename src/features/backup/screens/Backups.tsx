/** "Các bản sao lưu": what is on Google Drive, to restore or delete. */
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import {
  Card,
  ButtonRow,
  EmptyState,
  Header,
  Heading,
  ItemRow,
  PageScroll,
} from '../../../components';
import { CloudDone, HistoryIcon, Trash } from '../../../components/icons/icons';
import {
  choose,
  confirmDelete,
  notify,
  notifyDone,
} from '../../../components/overlays/Overlays';
import {
  backupSize,
  backupTime,
  driveProblem,
  type DriveBackup,
} from '../../../services/drive';
import { useAppTheme } from '../../../theme';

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
  const { colors } = useAppTheme();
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
    confirmDelete(
      'Xóa bản sao lưu?',
      () =>
        p.remove(b.id).then(
          () => {
            notifyDone('Đã xóa bản sao lưu');
            void refresh();
          },
          error => {
            const why = driveProblem(error);
            if (why) notify(...why);
          },
        ),
      'Bản ' +
        backupTime(b.time) +
        ' (' +
        backupSize(b) +
        ') sẽ bị xóa khỏi Google Drive và không lấy lại được.',
    );
  const open = (b: DriveBackup) =>
    choose({
      title: backupTime(b.time),
      items: [
        {
          value: 'restore',
          title: 'Khôi phục bản này',
          look: { icon: HistoryIcon },
        },
        { value: 'delete', title: 'Xóa bản này', look: { icon: Trash } },
      ],
      set: what => (what === 'restore' ? p.restore(b) : askDelete(b)),
    });
  const groups: [string, DriveBackup[]][] = [
    ['Máy này', (list ?? []).filter(b => b.own)],
    ['Máy khác hoặc lần cài trước', (list ?? []).filter(b => !b.own)],
  ];
  return (
    <>
      <Header title="Các bản sao lưu" back={p.back} />
      <PageScroll>
        {list?.length ? (
          groups.map(
            ([title, backups]) =>
              !!backups.length && (
                <View key={title}>
                  <Heading title={title} />
                  <Card list>
                    {backups.map(b => (
                      <ItemRow
                        key={b.id}
                        look={{ icon: CloudDone }}
                        title={backupTime(b.time)}
                        detail={
                          (b.own || !b.device ? '' : b.device + ' · ') +
                          backupSize(b)
                        }
                        onPress={p.busy ? undefined : () => open(b)}
                      />
                    ))}
                  </Card>
                </View>
              ),
          )
        ) : problem ? (
          <>
            <EmptyState title={problem} />
            <ButtonRow
              items={[{ title: 'Thử lại', onPress: () => void refresh() }]}
            />
          </>
        ) : list ? (
          <EmptyState title="Chưa có bản sao lưu nào" />
        ) : (
          <View style={s.wait}>
            <ActivityIndicator
              color={colors.onSplash}
              accessibilityLabel="Đang tải"
            />
          </View>
        )}
      </PageScroll>
    </>
  );
}

const s = StyleSheet.create({
  wait: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
