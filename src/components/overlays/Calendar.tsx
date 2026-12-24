import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { asDate, day, fullDate } from '../../domain/domain';
import { useAppTheme, center } from '../../theme';
import Dialog from './Dialog';
import { T } from '../text/T';
import { Button } from '../buttons/Button';
import { Cell, ClearButton, Stepper } from './PickerParts';
import type { DatePick } from './types';

const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
export function Calendar({
  value,
  set,
  future,
  clear,
  close,
}: DatePick & { close: () => void }) {
  const { colors } = useAppTheme();
  const today = day();
  const [picked, setPicked] = useState(value);
  const [month, setMonth] = useState(value.slice(0, 7));
  const first = asDate(month + '-01');
  const year = first.getFullYear();
  const index = first.getMonth();
  const blanks = (first.getDay() + 6) % 7;
  const count = new Date(year, index + 1, 0).getDate();
  // Always six weeks, so the dialog keeps its height between months.
  const cells = Array.from({ length: 42 }, (_, i) => {
    const n = i - blanks + 1;
    return n > 0 && n <= count ? n : 0;
  });
  const shift = (delta: number) =>
    setMonth(day(new Date(year, index + delta, 1, 12)).slice(0, 7));
  return (
    <Dialog
      title="Chọn ngày"
      headline={fullDate(picked)}
      close={close}
      actions={
        <>
          <Button
            kind="text"
            title="Hôm nay"
            onPress={() => {
              setPicked(today);
              setMonth(today.slice(0, 7));
            }}
          />
          <ClearButton clear={clear} close={close} />
          <View style={s.grow} />
          <Button kind="text" title="Hủy" onPress={close} />
          <Button
            kind="text"
            title="Chọn"
            onPress={() => {
              close();
              set(picked);
            }}
          />
        </>
      }
    >
      <View style={s.panel}>
        <Stepper
          title={`Tháng ${index + 1}, ${year}`}
          unit="Tháng"
          step={shift}
          last={!future && month >= today.slice(0, 7)}
        />
        <View style={s.week}>
          {weekdays.map(name => (
            <View key={name} style={s.cell}>
              <T size={13} color={colors.onSurfaceVariant}>
                {name}
              </T>
            </View>
          ))}
        </View>
        <View style={s.grid}>
          {cells.map((n, i) => {
            if (!n) return <View key={i} style={s.cell} />;
            const date = month + '-' + String(n).padStart(2, '0');
            return (
              <View key={i} style={s.cell}>
                <Cell
                  title={String(n)}
                  label={`Ngày ${n} tháng ${index + 1}`}
                  selected={date === picked}
                  now={date === today}
                  boldNow
                  off={!future && date > today}
                  style={s.day}
                  onPress={() => setPicked(date)}
                />
              </View>
            );
          })}
        </View>
      </View>
    </Dialog>
  );
}

const s = StyleSheet.create({
  panel: { paddingHorizontal: 12, gap: 4 },
  grow: { flex: 1 },
  week: { flexDirection: 'row' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { ...center, width: `${100 / 7}%`, height: 48 },
  day: { width: 40, height: 40, borderRadius: 20 },
});
