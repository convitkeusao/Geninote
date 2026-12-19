/** Figma 25 · Thông báo, and 25b when every budget is fine. */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import {
  AppIcon,
  Check,
  Clock,
  Donut,
  EditNote,
  EventNote,
  Handshake,
  Plus,
} from '../../../components/icons/icons';
import {
  Budget,
  Data,
  type DebtPerson,
  labels,
  money,
  monthlyOn,
  reminderTimes,
  spent,
} from '../../../domain/domain';
import { DebtPersonRow } from '../../../components/ui/DebtPersonRow';
import { PageHeader } from '../../../components/ui/PageHeader';
import { ProgressLinear } from '../../../components/ui/ProgressLinear';
import { GroupTitle } from '../../../components/ui/GroupTitle';
import { pickTime } from '../../../components/overlays/Overlays';
import { Shape } from '../../../components/ui/shapes';
import { WindShape } from '../../../components/ui/WindShape';
import { Toggle } from '../../../components/ui/Toggle';
import { categoryIcons } from '../../../components/ui/categoryIcons';
import { useAppTheme } from '../../../theme';

export type NoticeSettings = Partial<
  Pick<
    Data,
    'alerts' | 'reminders' | 'reminderTimes' | 'monthly' | 'dueNotices'
  >
>;
const MOST_TIMES = 5;
/** "07:00" is shown as "7:00". */
const clock = (time: string) => time.replace(/^0/, '');

export default function Notices({
  data,
  budgets,
  alerts,
  debts,
  today,
  back,
  open,
  openDebt,
  set,
}: {
  data: Data;
  /** How many budgets this month has. */
  budgets: number;
  /** Those at 80% or more. */
  alerts: Budget[];
  /** Overdue, or due by tomorrow. */
  debts: DebtPerson[];
  today: string;
  back: () => void;
  /** To the budgets page. */
  open: () => void;
  openDebt: (id: string) => void;
  set: (change: NoticeSettings) => void;
}) {
  const { colors } = useAppTheme();
  const times = reminderTimes(data);
  const setTimes = (list: string[]) =>
    set({ reminderTimes: [...new Set(list)].sort() });
  const others = (time: string) => times.filter(x => x !== time);
  const near = alerts
    .map(budget => {
      const used = spent(data, budget);
      return { budget, used, ratio: used / budget.limit };
    })
    .sort((a, b) => b.ratio - a.ratio);
  const card = [s.card, { backgroundColor: colors.surfaceContainerLow }];
  return (
    <View>
      <PageHeader title="Thông báo" back={back} />
      <View style={s.content}>
        {!!debts.length && (
          <>
            <GroupTitle title="Nợ đến hạn" />
            <View style={card}>
              {debts.map(x => (
                <DebtPersonRow
                  key={x.id}
                  person={x}
                  today={today}
                  onPress={() => openDebt(x.id)}
                />
              ))}
            </View>
          </>
        )}
        <GroupTitle title="Ngân sách cần chú ý" />
        {near.length ? (
          <View style={card}>
            {near.map(({ budget, used, ratio }) => {
              const over = ratio >= 1;
              const text =
                ratio > 1
                  ? 'Vượt ' + money(used - budget.limit)
                  : over
                  ? 'Đã dùng hết'
                  : 'Đã dùng ' + Math.floor(ratio * 100) + '%';
              const name = labels[budget.category];
              return (
                <TouchableRipple
                  key={budget.id}
                  onPress={open}
                  accessibilityLabel={name + ', ' + text}
                >
                  <View style={s.budget}>
                    <View
                      style={[
                        s.avatar,
                        {
                          backgroundColor: over
                            ? colors.errorContainer
                            : colors.warningContainer,
                        },
                      ]}
                    >
                      {React.createElement(categoryIcons[budget.category], {
                        size: 20,
                        color: over
                          ? colors.onErrorContainer
                          : colors.onWarningContainer,
                      })}
                    </View>
                    <View style={[s.grow, s.used]}>
                      <View style={s.line}>
                        <Text
                          variant="bodyLarge"
                          numberOfLines={1}
                          style={s.grow}
                        >
                          {name}
                        </Text>
                        <Text
                          variant="labelLarge"
                          style={{
                            color: over ? colors.error : colors.warning,
                          }}
                        >
                          {text}
                        </Text>
                      </View>
                      <ProgressLinear value={ratio} />
                    </View>
                  </View>
                </TouchableRipple>
              );
            })}
          </View>
        ) : (
          <TouchableRipple borderless onPress={open} style={card}>
            <View style={s.fine}>
              {!budgets ? (
                <WindShape size={56} />
              ) : (
                <View>
                  <Shape
                    name="Cookie"
                    size={56}
                    color={colors.primaryContainer}
                  />
                  <View style={s.middle}>
                    <Check size={28} color={colors.onPrimaryContainer} />
                  </View>
                </View>
              )}
              <View style={[s.grow, s.fineText]}>
                <Text variant="titleMedium">
                  {budgets ? 'Mọi ngân sách đều ổn' : 'Chưa đặt ngân sách'}
                </Text>
                <Text
                  variant="bodySmall"
                  style={{ color: colors.onSurfaceVariant }}
                >
                  {budgets
                    ? 'Chưa danh mục nào chạm 80%'
                    : 'Đặt hạn mức để biết khi sắp tiêu hết'}
                </Text>
              </View>
            </View>
          </TouchableRipple>
        )}
        <View style={s.second}>
          <GroupTitle title="Nhắc nhở" />
        </View>
        <View style={card}>
          <Switch
            icon={Donut}
            title="Cảnh báo ngân sách"
            detail="Khi chạm 80% và 100%"
            value={data.alerts}
            set={alertsOn => set({ alerts: alertsOn })}
          />
          <Switch
            icon={EditNote}
            title="Nhắc ghi thu chi"
            detail="Mỗi ngày"
            value={data.reminders}
            set={reminders => set({ reminders })}
          />
          {/* Stays in place when the reminder is off, so nothing below moves. */}
          <View style={[s.times, !data.reminders && s.off]}>
            {times.map(time => (
              <Time
                key={time}
                icon={Clock}
                title={clock(time)}
                label={'Sửa giờ nhắc ' + clock(time)}
                onPress={
                  data.reminders
                    ? () =>
                        pickTime(
                          time,
                          next => setTimes([...others(time), next]),
                          times.length > 1
                            ? () => setTimes(others(time))
                            : undefined,
                        )
                    : undefined
                }
              />
            ))}
            {times.length < MOST_TIMES && (
              <Time
                add
                icon={Plus}
                title="Thêm"
                label="Thêm giờ nhắc"
                onPress={
                  data.reminders
                    ? () => pickTime('', next => setTimes([...times, next]))
                    : undefined
                }
              />
            )}
          </View>
          <Switch
            icon={EventNote}
            title="Tổng kết cuối tháng"
            detail="20:00 ngày 28"
            value={monthlyOn(data)}
            set={monthly => set({ monthly })}
          />
          <Switch
            icon={Handshake}
            title="Nhắc hạn nợ"
            detail="Trước 1 ngày"
            value={data.dueNotices !== false}
            set={dueNotices => set({ dueNotices })}
          />
        </View>
      </View>
    </View>
  );
}

function Switch({
  icon,
  title,
  detail,
  value,
  set,
}: {
  icon: AppIcon;
  title: string;
  detail: string;
  value: boolean;
  set: (value: boolean) => void;
}) {
  const { colors } = useAppTheme();
  const flip = () => set(!value);
  return (
    // Screen readers only meet the switch itself.
    <TouchableRipple onPress={flip} accessible={false}>
      <View style={s.setting}>
        {React.createElement(icon, {
          size: 24,
          color: colors.onSurfaceVariant,
        })}
        <View style={s.grow}>
          <Text variant="bodyLarge">{title}</Text>
          <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
            {detail}
          </Text>
        </View>
        <Toggle label={title} value={value} onValueChange={flip} />
      </View>
    </TouchableRipple>
  );
}

function Time({
  icon,
  title,
  label,
  add,
  onPress,
}: {
  icon: AppIcon;
  title: string;
  label: string;
  add?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useAppTheme();
  const color = add ? colors.primary : colors.onSecondaryContainer;
  return (
    <TouchableRipple
      borderless
      disabled={!onPress}
      onPress={onPress}
      hitSlop={{ top: 8, bottom: 8 }}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        s.time,
        add
          ? [s.add, { borderColor: colors.outlineVariant }]
          : { backgroundColor: colors.secondaryContainer },
      ]}
    >
      <View style={s.timeBody}>
        {React.createElement(icon, { size: 18, color })}
        <Text variant="labelLarge" style={{ color }}>
          {title}
        </Text>
      </View>
    </TouchableRipple>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  // Each heading brings 4dp of its own.
  content: { gap: 12, paddingHorizontal: 16 },
  second: { paddingTop: 4 },
  card: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
  budget: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  used: { gap: 6 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  fineText: { gap: 2 },
  middle: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // The 48dp switch makes the row 64dp high.
  setting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  times: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingLeft: 56,
    paddingRight: 16,
    paddingTop: 4,
    paddingBottom: 12,
  },
  off: { opacity: 0.38 },
  time: { height: 32, borderRadius: 8 },
  add: { borderWidth: 1 },
  timeBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
  },
});
