import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { day } from '../../domain/domain';
import { ChevronLeft, ChevronRight } from '../icons/icons';
import { useAppTheme, center, spread } from '../../theme';
import Dialog from './Dialog';
import { IconButton } from '../ui/IconButton';
import { T } from '../ui/T';
import { Tap } from '../ui/Tap';
import { TextButton } from '../ui/TextButton';
import type { DatePick } from './types';

export function Months({
  value,
  set,
  future,
  clear,
  close,
}: DatePick & { close: () => void }) {
  const { colors } = useAppTheme();
  const today = day();
  const [year, setYear] = useState(Number(value.slice(0, 4)));
  const thisYear = Number(today.slice(0, 4));
  return (
    <Dialog
      title="Chọn tháng"
      close={close}
      actions={
        <>
          {clear && (
            <TextButton
              title="Bỏ hạn"
              on={() => {
                close();
                clear();
              }}
            />
          )}
          <TextButton title="Hủy" on={close} />
        </>
      }
    >
      <View style={s.panel}>
        <View style={spread}>
          <IconButton
            icon={ChevronLeft}
            label="Năm trước"
            on={() => setYear(year - 1)}
          />
          <T bold>{String(year)}</T>
          <IconButton
            icon={ChevronRight}
            label="Năm sau"
            on={future || year < thisYear ? () => setYear(year + 1) : undefined}
          />
        </View>
        <View style={s.grid}>
          {Array.from({ length: 12 }, (_, i) => {
            const month = year + '-' + String(i + 1).padStart(2, '0');
            const selected = month === value.slice(0, 7);
            const now = today.slice(0, 7);
            const off = future ? month < now : month > now;
            return (
              <View key={month} style={s.monthCell}>
                <Tap
                  on={
                    off
                      ? undefined
                      : () => {
                          close();
                          // Months in progress open on today, past ones on day 1.
                          set(
                            month === today.slice(0, 7) ? today : month + '-01',
                          );
                        }
                  }
                  label={`Tháng ${i + 1} năm ${year}`}
                  selected={selected}
                  onDark={selected}
                  style={[
                    s.month,
                    {
                      backgroundColor: selected
                        ? colors.primary
                        : colors.surfaceContainerHighest,
                    },
                  ]}
                >
                  <T
                    bold={selected}
                    color={
                      selected
                        ? colors.onPrimary
                        : off
                        ? colors.outlineVariant
                        : colors.onSurface
                    }
                  >
                    {'Tháng ' + (i + 1)}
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
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  monthCell: { width: '33.33%', padding: 4 },
  month: { ...center, minHeight: 48, borderRadius: 24 },
});
