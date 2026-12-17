import React from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import {
  BellActive,
  CallMade,
  CallReceived,
  EditNote,
  EventDay,
  MoreVert,
  Send,
} from '../../../components/icons/icons';
import {
  Data,
  Entry,
  Wallet,
  balance,
  dueText,
  fmt,
  money,
  plus,
  pretty,
  shortDate,
} from '../../../domain/domain';
import { debtProgress, debtStart } from '../utils/debts';
import {
  choose,
  confirm,
  notify,
  pick,
} from '../../../components/overlays/Overlays';
import { LetterAvatar } from '../../../components/ui/LetterAvatar';
import { buttonIcon } from '../../../components/ui/buttonIcon';
import { PageHeader } from '../../../components/ui/PageHeader';
import { ProgressLinear } from '../../../components/ui/ProgressLinear';
import { Toggle } from '../../../components/ui/Toggle';
import { componentSize, useAppTheme } from '../../../theme';
import { GroupTitle } from '../../../components/ui/GroupTitle';
import { DetailRow } from '../../../components/ui/DetailRow';
import { HistoryRow } from '../../../components/ui/HistoryRow';
import { isLate, toneOf } from '../utils/debtLabels';

/** 17c · Chi tiết khoản nợ */
export function DebtDetail({
  data,
  wallet: w,
  today,
  back,
  edit,
  remove,
  repay,
  setDue,
  remind,
  setRemind,
  openEntry,
}: {
  data: Data;
  wallet: Wallet;
  today: string;
  back: () => void;
  edit: () => void;
  remove: () => void;
  repay: () => void;
  setDue: (due?: string) => void;
  remind: boolean;
  setRemind: (on: boolean) => void;
  openEntry: (entry: Entry) => void;
}) {
  const { colors } = useAppTheme();
  const muted = { color: colors.onSurfaceVariant };
  const lent = w.kind === 'lent';
  const left = Math.abs(balance(data, w));
  const { paid, total } = debtProgress(data, w);
  const late = !!left && isLate(w, today);
  const start = debtStart(w);
  const history = data.entries
    .filter(e => e.wallet === w.id)
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date));
  const menu = () =>
    choose({
      title: w.name,
      items: [
        { value: 'edit', title: 'Sửa khoản nợ' },
        { value: 'remove', title: 'Xóa khoản nợ' },
      ],
      set: action =>
        action === 'edit'
          ? edit()
          : history.length
          ? notify('Không thể xóa khoản nợ này', 'Đã có lần trả hoặc vay thêm.')
          : confirm({
              title: 'Xóa khoản nợ của ' + w.name + '?',
              message: 'Không thể hoàn tác.',
              action: 'Xóa',
              danger: true,
              on: remove,
            }),
    });
  const ask = () =>
    Share.share({
      message:
        'Chào ' +
        w.name +
        ', bạn còn nợ mình ' +
        money(left) +
        (w.due ? ', hạn trả ' + pretty(w.due) : '') +
        '. Bạn gửi lại giúp mình nhé!',
    }).catch(() => notify('Không mở được phần chia sẻ'));
  return (
    <View>
      <PageHeader
        title={w.name}
        back={back}
        actions={[{ icon: MoreVert, label: 'Tùy chọn khác', onPress: menu }]}
      />
      <View style={s.content}>
        <View
          style={[
            s.card,
            s.summary,
            { backgroundColor: colors.surfaceContainerHigh },
          ]}
        >
          <View style={s.who}>
            <LetterAvatar name={w.name} tone={late ? 'error' : toneOf(w)} />
            <Text variant="bodyMedium" style={s.grow}>
              {lent ? 'Họ nợ mình' : 'Mình nợ'}
            </Text>
          </View>
          <Text variant="headlineLarge" numberOfLines={1} adjustsFontSizeToFit>
            {left ? 'Còn nợ ' + money(left) : 'Đã trả hết'}
          </Text>
          {paid > 0 && (
            <>
              <ProgressLinear value={paid / total} tone="normal" />
              <Text variant="bodySmall" style={muted}>
                {'Đã trả ' + fmt(paid) + ' / ' + money(total)}
              </Text>
            </>
          )}
        </View>
        {!!left && (
          <View style={s.buttons}>
            <Button
              mode="contained"
              onPress={repay}
              style={s.grow}
              contentStyle={s.medium}
              labelStyle={s.label}
              children={lent ? 'Thu nợ' : 'Trả nợ'}
            />
            {lent && (
              <Button
                mode="contained-tonal"
                icon={buttonIcon(Send)}
                onPress={() => void ask()}
                style={s.grow}
                contentStyle={s.medium}
                labelStyle={s.label}
                children="Nhắc nợ"
              />
            )}
          </View>
        )}
        <View style={[s.list, { backgroundColor: colors.surfaceContainerLow }]}>
          <DetailRow
            icon={EventDay}
            text={
              w.due
                ? 'Hạn ' +
                  pretty(w.due) +
                  (left ? ' · ' + dueText(w.due, today).toLowerCase() : '')
                : 'Thêm hạn trả'
            }
            color={
              late ? colors.error : w.due ? undefined : colors.onSurfaceVariant
            }
            onPress={() =>
              pick(
                w.due || today,
                setDue,
                true,
                w.due ? () => setDue(undefined) : undefined,
              )
            }
          />
          <DetailRow
            icon={BellActive}
            text="Nhắc trước 1 ngày"
            end={
              <Toggle
                label="Nhắc trước 1 ngày"
                value={remind}
                onValueChange={() => setRemind(!remind)}
              />
            }
          />
          <DetailRow
            icon={EditNote}
            text={w.note || 'Thêm ghi chú'}
            color={w.note ? undefined : colors.onSurfaceVariant}
            onPress={edit}
          />
        </View>
        <GroupTitle title="Lịch sử" />
        <View style={[s.list, { backgroundColor: colors.surfaceContainerLow }]}>
          {history.map((e, i) => {
            // Money into a loan makes it bigger; into a debt it pays it back.
            const returned = plus(e) !== lent;
            return (
              <HistoryRow
                key={e.id}
                icon={plus(e) ? CallMade : CallReceived}
                title={
                  e.kind === 'expense'
                    ? e.note.trim() || 'Chi tiêu'
                    : returned
                    ? !left && i === 0
                      ? 'Trả hết'
                      : 'Trả một phần'
                    : lent
                    ? 'Cho vay thêm'
                    : 'Vay thêm'
                }
                date={shortDate(e.date, today)}
                amount={(returned ? (lent ? '+' : '−') : '') + money(e.amount)}
                color={returned && lent ? colors.primary : undefined}
                onPress={() => openEntry(e)}
              />
            );
          })}
          {!!w.opening && (
            <HistoryRow
              icon={lent ? CallMade : CallReceived}
              title={lent ? 'Cho vay' : 'Đi vay'}
              date={start && shortDate(start, today)}
              amount={money(Math.abs(w.opening))}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  content: { gap: 16, paddingTop: 12, paddingHorizontal: 16 },
  card: {
    minHeight: componentSize.card,
    justifyContent: 'space-between',
    gap: 4,
    borderRadius: 16,
    padding: 16,
  },
  summary: { gap: 6 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  list: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
  buttons: { flexDirection: 'row', gap: 8 },
  medium: { height: 48 },
  label: { fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
});
