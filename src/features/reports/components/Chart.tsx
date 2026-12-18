import React, { useMemo, useState } from 'react';
import {
  Animated,
  StyleSheet,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { Text } from 'react-native-paper';
import { Entry, asDate, day, money, pretty } from '../../../domain/domain';
import { axisTop, period, tick } from '../utils/reportData';
import { useProgress } from '../../../hooks/motion';
import { useAppTheme } from '../../../theme';

// The plot of the Figma frame, from its top.
const TOP = 20;
const BASE = 140;
const TIP = 48;
const TIP_ROOM = 150;
const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

/** One bar a day. A single day is shown within its week. */
export function Chart({
  entries,
  kind,
  date,
  mode,
  today,
  setDate,
}: {
  entries: Entry[];
  kind: 'income' | 'expense';
  date: string;
  mode: number;
  today: string;
  setDate: (date: string) => void;
}) {
  const { colors } = useAppTheme();
  const [width, setWidth] = useState(0);
  const grown = useProgress({ duration: 400 });
  const [picked, setPicked] = useState<string>();
  const days = useMemo(() => {
    const { from, to } = period(date, mode || 1);
    const totals = new Map<string, number>();
    for (const e of entries)
      if (e.kind === kind && e.date >= from && e.date <= to)
        totals.set(e.date, (totals.get(e.date) ?? 0) + e.amount);
    const list: { date: string; amount: number }[] = [];
    const cursor = asDate(from);
    for (let at = from; at <= to; at = day(cursor)) {
      list.push({ date: at, amount: totals.get(at) ?? 0 });
      cursor.setDate(cursor.getDate() + 1);
    }
    return list;
  }, [entries, kind, date, mode]);
  const most = Math.max(...days.map(x => x.amount));
  const top = axisTop(most);
  const now = days.findIndex(x => x.date === today);
  // Today, or the day with the most when the period is over.
  const usual = mode
    ? now >= 0
      ? now
      : days.findIndex(x => x.amount === most)
    : days.findIndex(x => x.date === date);
  // A day picked in another period no longer counts.
  const chosen = mode ? days.findIndex(x => x.date === picked) : -1;
  const focus = chosen < 0 ? usual : chosen;
  const wide = Math.min(24, (width / days.length) * 0.55);
  const step = (width - 16 - wide) / (days.length - 1);
  const middle = (i: number) => 8 + wide / 2 + i * step;
  const height = (amount: number) => Math.max(2, (amount / top) * (BASE - TOP));
  const touch = (e: GestureResponderEvent) => {
    const i = Math.max(
      0,
      Math.min(
        days.length - 1,
        Math.round((e.nativeEvent.locationX - middle(0)) / step),
      ),
    );
    if (days[i].date > today) return;
    if (mode) setPicked(days[i].date);
    else setDate(days[i].date);
  };
  const shown = days[focus];
  const tipTop = BASE - height(shown.amount) - 8 - TIP;
  // Over a tall bar there is no room, so the tip stands beside it.
  const beside = tipTop < 0;
  const x = middle(focus);
  const right = beside
    ? x + wide / 2 + 8 + TIP_ROOM > width
    : x + TIP_ROOM / 2 > width;
  const left = beside ? !right : x < TIP_ROOM / 2;
  const tipLeft = right
    ? (beside ? x - wide / 2 - 8 : width) - TIP_ROOM
    : left
    ? beside
      ? x + wide / 2 + 8
      : 0
    : x - TIP_ROOM / 2;
  const name =
    (shown.date === today
      ? 'Hôm nay'
      : weekdays[(asDate(shown.date).getDay() + 6) % 7]) +
    ', ' +
    pretty(shown.date).slice(0, 5);
  const small = { color: colors.onSurfaceVariant };
  return (
    <View
      style={s.chart}
      onLayout={e => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={
        'Biểu đồ theo ngày. ' + name + ', ' + money(shown.amount)
      }
    >
      {width > 0 && (
        <>
          {[0, 0.5, 1].map(part => (
            <View
              key={part}
              style={[
                s.grid,
                {
                  top: BASE - part * (BASE - TOP),
                  backgroundColor: part
                    ? colors.surfaceContainerHighest
                    : colors.outlineVariant,
                },
              ]}
            />
          ))}
          {days.map((one, i) =>
            one.date > today ? (
              <View
                key={one.date}
                style={[
                  s.dot,
                  {
                    left: middle(i) - 2,
                    backgroundColor: colors.outlineVariant,
                  },
                ]}
              />
            ) : (
              <Animated.View
                key={one.date}
                style={[
                  s.column,
                  i !== focus && s.quiet,
                  {
                    left: middle(i) - wide / 2,
                    width: wide,
                    top: BASE - height(one.amount),
                    height: height(one.amount),
                    backgroundColor: colors.primary,
                    transform: [{ scaleY: grown }],
                  },
                ]}
              />
            ),
          )}
          {[0.5, 1].map(part => (
            <Text
              key={part}
              variant="labelSmall"
              style={[s.tick, small, { top: BASE - part * (BASE - TOP) - 16 }]}
            >
              {tick(top * part)}
            </Text>
          ))}
          {days.map(
            (one, i) =>
              (days.length === 7 ||
                (i % 7 === 0 && i < 28) ||
                i === days.length - 1) && (
                <Text
                  key={one.date}
                  variant="labelSmall"
                  style={[s.day, small, { left: middle(i) - 14 }]}
                >
                  {days.length === 7 ? weekdays[i] : i + 1}
                </Text>
              ),
          )}
          <View
            style={[
              s.tipRoom,
              { left: tipLeft, top: Math.max(0, tipTop) },
              right ? s.toRight : !left && s.toMiddle,
            ]}
          >
            <View style={[s.tip, { backgroundColor: colors.inverseSurface }]}>
              <Text
                variant="labelSmall"
                style={{ color: colors.inverseOnSurface }}
              >
                {name}
              </Text>
              <Text
                variant="labelLarge"
                style={{ color: colors.inverseOnSurface }}
              >
                {money(shown.amount)}
              </Text>
            </View>
          </View>
          <View
            style={StyleSheet.absoluteFill}
            onStartShouldSetResponder={() => true}
            onResponderGrant={touch}
            onResponderMove={touch}
          />
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  chart: { height: 180 },
  grid: { position: 'absolute', left: 0, right: 16, height: 1 },
  tick: { position: 'absolute', right: 0 },
  day: { position: 'absolute', top: 148, width: 28, textAlign: 'center' },
  column: {
    position: 'absolute',
    transformOrigin: 'bottom',
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  quiet: { opacity: 0.55 },
  dot: {
    position: 'absolute',
    top: BASE - 2,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  tipRoom: { position: 'absolute', width: TIP_ROOM, alignItems: 'flex-start' },
  toMiddle: { alignItems: 'center' },
  toRight: { alignItems: 'flex-end' },
  tip: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
});
