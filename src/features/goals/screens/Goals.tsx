/** Figma row "Mục tiêu": 19 list, 19b trống, 19c Chi tiết, 19d Thêm, 19e Để dành / Rút ra. */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text, TouchableRipple } from 'react-native-paper';
import { Check, Plus } from '../../../components/icons/icons';
import {
  Data,
  Wallet,
  balance,
  money,
  shortDate,
} from '../../../domain/domain';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PageHeader } from '../../../components/ui/PageHeader';
import { ProgressLinear } from '../../../components/ui/ProgressLinear';
import { GroupTitle } from '../../../components/ui/GroupTitle';
import { WalletAvatar } from '../../../components/ui/WalletAvatar';
import { useAppTheme } from '../../../theme';
import { goalPlan, reachedOn, monthOf } from '../utils/goalPlan';

function GoalCard({
  data,
  goal,
  today,
  onPress,
}: {
  data: Data;
  goal: Wallet;
  today: string;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const { saved, target, missing, months, ratio, percent } = goalPlan(
    data,
    goal,
    today,
  );
  const day = missing ? undefined : reachedOn(data, goal);
  const detail = !missing
    ? 'Hoàn thành' + (day ? ' ' + shortDate(day, today) : '')
    : months === undefined
    ? 'Không đặt hạn'
    : 'Hạn ' +
      monthOf(goal.due!) +
      ' · ' +
      (months > 0
        ? 'còn ' + months + ' tháng'
        : months === 0
        ? 'trong tháng này'
        : 'đã quá hạn');
  return (
    <TouchableRipple
      borderless
      onPress={onPress}
      accessibilityLabel={goal.name + ', ' + percent + '%, ' + detail}
      style={[s.goal, { backgroundColor: colors.surfaceContainerLow }]}
    >
      <View style={s.goalBody}>
        <View style={s.line}>
          <WalletAvatar wallet={goal} />
          <View style={s.grow}>
            <Text variant="titleMedium" numberOfLines={1}>
              {goal.name}
            </Text>
            <Text
              variant="bodySmall"
              numberOfLines={1}
              style={{
                color: !missing
                  ? colors.primary
                  : (months ?? 0) < 0
                  ? colors.error
                  : colors.onSurfaceVariant,
              }}
            >
              {detail}
            </Text>
          </View>
          {missing ? (
            <Text variant="labelLarge" style={{ color: colors.primary }}>
              {percent + '%'}
            </Text>
          ) : (
            <View style={[s.done, { backgroundColor: colors.primary }]}>
              <Check size={16} color={colors.onPrimary} />
              <Text variant="labelMedium" style={{ color: colors.onPrimary }}>
                Đã đạt
              </Text>
            </View>
          )}
        </View>
        <ProgressLinear value={ratio} tone="normal" />
        <View style={s.line}>
          <Text variant="labelLarge" style={s.grow}>
            {money(saved)}
          </Text>
          <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
            {'/ ' + money(target)}
          </Text>
        </View>
      </View>
    </TouchableRipple>
  );
}

/** 19 · Mục tiêu, and 19b when there is none. */
export function Goals({
  data,
  today,
  back,
  open,
  add,
}: {
  data: Data;
  today: string;
  back: () => void;
  open: (goal: Wallet) => void;
  add: () => void;
}) {
  const { colors } = useAppTheme();
  const goals = data.wallets
    .filter(w => w.kind === 'goal')
    .sort((a, b) => (a.due ?? '9999').localeCompare(b.due ?? '9999'));
  const isDone = (w: Wallet) => balance(data, w) >= (w.target || 0);
  const active = goals.filter(w => !isDone(w));
  const done = goals.filter(isDone);
  // What is still being saved for; all of them once everything is reached.
  const counted = active.length ? active : done;
  const card = (goal: Wallet) => (
    <GoalCard
      key={goal.id}
      data={data}
      goal={goal}
      today={today}
      onPress={() => open(goal)}
    />
  );
  return (
    <View style={s.page}>
      <PageHeader
        title="Mục tiêu"
        back={back}
        actions={
          goals.length
            ? [{ icon: Plus, label: 'Thêm mục tiêu', onPress: add }]
            : []
        }
      />
      {goals.length ? (
        <View style={[s.content, s.tight]}>
          <View
            style={[s.card, { backgroundColor: colors.surfaceContainerHigh }]}
          >
            <Text variant="bodyMedium">Đã để dành</Text>
            <Text
              variant="headlineLarge"
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {money(counted.reduce((n, w) => n + balance(data, w), 0))}
            </Text>
            <Text
              variant="bodySmall"
              style={{ color: colors.onSurfaceVariant }}
            >
              {'trên tổng ' +
                money(counted.reduce((n, w) => n + (w.target || 0), 0)) +
                ' của ' +
                counted.length +
                ' mục tiêu'}
            </Text>
          </View>
          {active.map(card)}
          {done.length > 0 && <GroupTitle title="Đã hoàn thành" />}
          {done.map(card)}
        </View>
      ) : (
        <>
          <EmptyState
            title="Chưa có mục tiêu nào"
            hint="Đặt một mục tiêu, để dành từng chút một."
          />
          <View style={s.emptyFooter}>
            <Button
              mode="contained"
              onPress={add}
              contentStyle={s.big}
              labelStyle={s.label}
              children="Thêm mục tiêu"
            />
          </View>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  page: { flexGrow: 1 },
  content: { gap: 16, paddingTop: 12, paddingHorizontal: 16 },
  tight: { gap: 12 },
  card: { gap: 4, borderRadius: 16, padding: 16 },
  goal: { borderRadius: 16 },
  goalBody: { gap: 12, padding: 16 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  done: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 8,
    paddingLeft: 8,
    paddingRight: 10,
    paddingVertical: 4,
  },
  big: { height: 56 },
  label: { fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
  // The page already leaves 24dp under its content.
  emptyFooter: { paddingHorizontal: 24, marginBottom: -16 },
});
