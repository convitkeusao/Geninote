import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import {
  AddCircle,
  CalendarDays,
  MoreVert,
  RemoveCircle,
} from '../../../components/icons/icons';
import {
  Data,
  Entry,
  Wallet,
  money,
  plus,
  shortDate,
} from '../../../domain/domain';
import { choose, confirm, notify } from '../../../components/overlays/Overlays';
import { PageHeader } from '../../../components/ui/PageHeader';
import { ProgressLinear } from '../../../components/ui/ProgressLinear';
import { GroupTitle } from '../../../components/ui/GroupTitle';
import { HistoryRow } from '../../../components/ui/HistoryRow';
import { WalletAvatar } from '../../../components/ui/WalletAvatar';
import { useAppTheme } from '../../../theme';
import type { GoalSide } from '../components/GoalSheet';
import { goalPlan, monthOf } from '../utils/goalPlan';

/** 19c · Chi tiết mục tiêu */
export function GoalDetail({
  data,
  goal,
  today,
  back,
  edit,
  remove,
  move,
  openEntry,
}: {
  data: Data;
  goal: Wallet;
  today: string;
  back: () => void;
  edit: () => void;
  remove: () => void;
  /** Opens 19e on this side. */
  move: (side: GoalSide) => void;
  openEntry: (entry: Entry) => void;
}) {
  const { colors } = useAppTheme();
  const { saved, target, missing, months, monthly, ratio, percent } = goalPlan(
    data,
    goal,
    today,
  );
  const history = data.entries
    .filter(e => e.wallet === goal.id)
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date));
  const menu = () =>
    choose({
      title: goal.name,
      items: [
        { value: 'edit', title: 'Sửa mục tiêu' },
        { value: 'remove', title: 'Xóa mục tiêu' },
      ],
      set: action =>
        action === 'edit'
          ? edit()
          : history.length
          ? notify('Không thể xóa mục tiêu này', 'Đã có lần để dành.')
          : confirm({
              title: 'Xóa mục tiêu ' + goal.name + '?',
              message: 'Không thể hoàn tác.',
              action: 'Xóa',
              danger: true,
              on: remove,
            }),
    });
  /** The other half of a transfer has the same id with the other ending. */
  const otherWallet = (e: Entry) => {
    const id = e.id.endsWith('-in')
      ? e.id.slice(0, -3) + '-out'
      : e.id.replace(/-out$/, '-in');
    const other = data.entries.find(x => x.id === id && x !== e)?.wallet;
    return data.wallets.find(w => w.id === other)?.name;
  };
  return (
    <View>
      <PageHeader
        title={goal.name}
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
          <View style={s.line}>
            <WalletAvatar wallet={goal} />
            <Text variant="bodyMedium" style={s.grow}>
              Đã để dành
            </Text>
            <Text variant="titleMedium" style={{ color: colors.primary }}>
              {percent + '%'}
            </Text>
          </View>
          <Text variant="headlineLarge" numberOfLines={1} adjustsFontSizeToFit>
            {money(saved)}
          </Text>
          <ProgressLinear value={ratio} tone="normal" />
          <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
            {missing
              ? 'Còn thiếu ' + money(missing) + ' / ' + money(target)
              : 'Đã đạt mục tiêu ' + money(target)}
          </Text>
        </View>
        {!!missing && months !== undefined && (
          <View style={[s.tip, { backgroundColor: colors.secondaryContainer }]}>
            <CalendarDays size={22} color={colors.onSecondaryContainer} />
            <Text
              variant="bodyMedium"
              style={[s.grow, { color: colors.onSecondaryContainer }]}
            >
              {months > 0
                ? 'Để dành ' +
                  money(monthly) +
                  '/tháng là kịp ' +
                  monthOf(goal.due!)
                : months === 0
                ? 'Để dành thêm ' + money(missing) + ' trong tháng này là kịp'
                : 'Đã quá hạn ' + monthOf(goal.due!)}
            </Text>
          </View>
        )}
        <View style={s.buttons}>
          <Button
            mode="contained"
            onPress={() => move('save')}
            style={s.grow}
            contentStyle={s.medium}
            labelStyle={s.label}
            children="Để dành"
          />
          <Button
            mode="contained-tonal"
            onPress={() => move('take')}
            style={s.grow}
            contentStyle={s.medium}
            labelStyle={s.label}
            children="Rút ra"
          />
        </View>
        {(history.length > 0 || !!goal.opening) && (
          <>
            <GroupTitle title="Lịch sử" />
            <View
              style={[s.list, { backgroundColor: colors.surfaceContainerLow }]}
            >
              {history.map(e => {
                const into = plus(e);
                const other = otherWallet(e);
                return (
                  <HistoryRow
                    key={e.id}
                    icon={into ? AddCircle : RemoveCircle}
                    title={
                      into
                        ? 'Để dành' + (other ? ' từ ' + other : '')
                        : 'Rút ra' + (other ? ' về ' + other : '')
                    }
                    date={shortDate(e.date, today)}
                    amount={(into ? '+' : '−') + money(e.amount)}
                    color={into ? colors.primary : undefined}
                    onPress={() => openEntry(e)}
                  />
                );
              })}
              {!!goal.opening && (
                <HistoryRow
                  icon={AddCircle}
                  title="Có sẵn từ đầu"
                  amount={money(goal.opening)}
                />
              )}
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  content: { gap: 16, paddingTop: 12, paddingHorizontal: 16 },
  card: { gap: 4, borderRadius: 16, padding: 16 },
  summary: { gap: 6 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  buttons: { flexDirection: 'row', gap: 8 },
  list: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
  medium: { height: 48 },
  label: { fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
});
