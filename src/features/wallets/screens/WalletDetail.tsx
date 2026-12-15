import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { PenLine, Plus, SyncAlt } from '../../../components/icons/icons';
import {
  Data,
  Entry,
  Wallet,
  balance,
  labels,
  money,
  plus,
  shortDate,
} from '../../../domain/domain';
import { buttonIcon } from '../../../components/ui/buttonIcon';
import { PageHeader } from '../../../components/ui/PageHeader';
import { categoryIcons } from '../../../components/ui/categoryIcons';
import { GroupTitle } from '../../../components/ui/GroupTitle';
import { HistoryRow } from '../../../components/ui/HistoryRow';
import { useAppTheme } from '../../../theme';
import { WalletAvatar } from '../../../components/ui/WalletAvatar';

/** An ordinary wallet, in the style of "17c · Chi tiết khoản nợ". */
export function WalletDetail({
  d,
  wallet: w,
  entries,
  whole,
  today,
  back,
  edit,
  transfer,
  openEntry,
}: {
  d: Data;
  wallet: Wallet;
  /** Everything that moved money here, newest first. */
  entries: Entry[];
  /** False while older lines are still to be drawn. */
  whole: boolean;
  today: string;
  back: () => void;
  edit: () => void;
  transfer: () => void;
  openEntry: (entry: Entry) => void;
}) {
  const { colors } = useAppTheme();
  const names = new Map(d.wallets.map(x => [x.id, x.name]));
  const owners = new Map(d.entries.map(e => [e.id, e.wallet]));
  /** The wallet at the other end of a transfer. */
  const partner = (e: Entry) =>
    names.get(
      owners.get(
        e.id.replace(/-(in|out)$/, (_, side) =>
          side === 'in' ? '-out' : '-in',
        ),
      ) ?? '',
    );
  return (
    <View>
      <PageHeader
        title={w.name}
        back={back}
        actions={[{ icon: PenLine, label: 'Sửa ví', onPress: edit }]}
      />
      <View style={s.content}>
        <View
          style={[s.preview, { backgroundColor: colors.surfaceContainerHigh }]}
        >
          <WalletAvatar wallet={w} size={48} />
          <View style={s.grow}>
            <Text variant="bodyMedium">{w.note || 'Số dư'}</Text>
            <Text
              variant="headlineLarge"
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {money(balance(d, w))}
            </Text>
          </View>
        </View>
        <Button
          mode="contained-tonal"
          icon={buttonIcon(SyncAlt)}
          onPress={transfer}
          contentStyle={s.removeBody}
          labelStyle={s.bigLabel}
          children="Chuyển tiền"
        />
        <GroupTitle title="Lịch sử" />
        <View style={[s.list, { backgroundColor: colors.surfaceContainerLow }]}>
          {entries.map(e => {
            const moved = e.kind === 'deposit' || e.kind === 'withdraw';
            const other = moved && e.id !== w.id ? partner(e) : undefined;
            const note = e.note.trim();
            const incoming = plus(e);
            return (
              <HistoryRow
                key={e.id}
                icon={moved ? SyncAlt : categoryIcons[e.category] || SyncAlt}
                title={
                  !moved
                    ? note || labels[e.category]
                    : other
                    ? (incoming ? 'Nhận từ ' : 'Chuyển đến ') + other
                    : 'Chuyển tiền'
                }
                date={shortDate(e.date, today)}
                amount={(incoming ? '+' : '−') + money(e.amount)}
                color={incoming ? colors.primary : undefined}
                onPress={() => openEntry(e)}
              />
            );
          })}
          {whole && (
            <HistoryRow
              icon={Plus}
              title="Số dư ban đầu"
              amount={money(w.opening)}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  content: { gap: 16, paddingTop: 16, paddingHorizontal: 16 },
  list: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: 16,
    padding: 16,
  },
  removeBody: { height: 48 },
  bigLabel: { fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
});
