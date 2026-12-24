import React, { useState } from 'react';
import { type Data, balance, day, money, pretty } from '../../domain/domain';
import { InfoRow } from '../lists/InfoRow';
import { walletMark } from '../media/looks';
import { choose, pick } from '../overlays/Overlays';

/** The day something happened; not after today. */
export const DateRow = ({
  value,
  set,
}: {
  value: string;
  set: (date: string) => void;
}) => (
  <InfoRow
    label="Ngày"
    value={value === day() ? 'Hôm nay' : pretty(value)}
    onPress={() => pick(value, set)}
  />
);

/** Which account the money is in. */
export function AccountRow({
  data,
  label = 'Tài khoản',
  title = label,
  value,
  set,
  none,
}: {
  data: Data;
  label?: string;
  /** Of the list to choose from. */
  title?: string;
  value: string;
  set: (id: string) => void;
  /** A last choice, for no account at all. */
  none?: string;
}) {
  // The first one stays, even a debt that older versions could pay from.
  const [first] = useState(value);
  const items = data.wallets
    .filter(w => !w.kind || w.id === first)
    .map(w => ({
      value: w.id,
      title: w.name,
      look: walletMark(w),
      detail: money(balance(data, w)),
    }));
  const choices = none ? [...items, { value: '', title: none }] : items;
  return (
    <InfoRow
      label={label}
      value={
        data.wallets.find(w => w.id === value)?.name ??
        (none ? 'Không tính' : 'Tiền mặt')
      }
      onPress={
        choices.length > 1
          ? () => choose({ title, value, items: choices, set })
          : undefined
      }
    />
  );
}
