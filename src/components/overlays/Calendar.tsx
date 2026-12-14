import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { asDate, day, fullDate } from '../../domain/domain';
import { ChevronLeft, ChevronRight } from '../icons/icons';
import { useAppTheme, center, spread } from '../../theme';
import Dialog from './Dialog';
import { IconButton } from '../ui/IconButton';
import { T } from '../ui/T';
import { Tap } from '../ui/Tap';
import { TextButton } from '../ui/TextButton';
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
          <TextButton
            title="Hôm nay"
            on={() => {
              setPicked(today);
              setMonth(today.slice(0, 7));
            }}
          />
          {clear && (
            <TextButton
              title="Bỏ hạn"
              on={() => {
                close();
                clear();
              }}
            />
          )}
          <View style={s.grow} />
          <TextButton title="Hủy" on={close} />
          <TextButton
            title="Chọn"
            on={() => {
              close();
              set(picked);
            }}
          />
        </>
      }
    >
      <View style={s.panel}>
        <View style={spread}>
          <IconButton
            icon={ChevronLeft}
            label="Tháng trước"
            on={() => shift(-1)}
          />
          <T bold>{`Tháng ${index + 1}, ${year}`}</T>
          <IconButton
            icon={ChevronRight}
            label="Tháng sau"
            on={
              future || month < today.slice(0, 7) ? () => shift(1) : undefined
            }
          />
        </View>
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
            const selected = date === picked;
            const off = !future && date > today;
            return (
              <View key={i} style={s.cell}>
                <Tap
                  on={off ? undefined : () => setPicked(date)}
                  label={`Ngày ${n} tháng ${index + 1}`}
                  selected={selected}
                  onDark={selected}
                  style={[
                    s.day,
                    {
                      backgroundColor: selected
                        ? colors.primary
                        : date === today
                        ? colors.secondaryContainer
                        : colors.surfaceContainerHigh,
                    },
                  ]}
                >
                  <T
                    size={16}
                    bold={selected || date === today}
                    color={
                      selected
                        ? colors.onPrimary
                        : off
                        ? colors.outlineVariant
                        : colors.onSurface
                    }
                  >
                    {n}
                  </T>
                </Tap>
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
  day: {
    ...center,
    width: 40,
    height: 40,
    borderRadius: 20,
  },
});
