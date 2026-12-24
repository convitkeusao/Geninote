import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { day } from '../../domain/domain';
import Dialog from './Dialog';
import { Button } from '../buttons/Button';
import { Cell, ClearButton, Stepper } from './PickerParts';
import type { DatePick } from './types';

export function Months({
  value,
  set,
  future,
  clear,
  close,
}: DatePick & { close: () => void }) {
  const today = day();
  const [year, setYear] = useState(Number(value.slice(0, 4)));
  const now = today.slice(0, 7);
  const thisYear = Number(today.slice(0, 4));
  return (
    <Dialog
      title="Chọn tháng"
      close={close}
      actions={
        <>
          <ClearButton clear={clear} close={close} />
          <Button kind="text" title="Hủy" onPress={close} />
        </>
      }
    >
      <View style={s.panel}>
        <Stepper
          title={String(year)}
          unit="Năm"
          step={by => setYear(year + by)}
          last={!future && year >= thisYear}
        />
        <View style={s.grid}>
          {Array.from({ length: 12 }, (_, i) => {
            const month = year + '-' + String(i + 1).padStart(2, '0');
            return (
              <View key={month} style={s.monthCell}>
                <Cell
                  title={'Tháng ' + (i + 1)}
                  label={`Tháng ${i + 1} năm ${year}`}
                  selected={month === value.slice(0, 7)}
                  now={month === now}
                  off={future ? month < now : month > now}
                  style={s.month}
                  onPress={() => {
                    close();
                    // Months in progress open on today, past ones on day 1.
                    set(month === now ? today : month + '-01');
                  }}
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
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  monthCell: { width: '33.33%', padding: 4 },
  month: { minHeight: 48, borderRadius: 24 },
});
