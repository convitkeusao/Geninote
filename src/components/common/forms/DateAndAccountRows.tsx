import React, { useState } from 'react';
import { type Data, balance, day, money, pretty } from '../../../utils';
import { SelectField } from './SelectField';
import { Calendar, Wallet } from '../icons/icons';
import { walletMark } from '../media/iconStyles';
import { choose, pick } from '../overlays/OverlayHost';

export const DateRow = ({
  value,
  set,
}: {
  value: string;
  set: (date: string) => void;
}) => (
  <SelectField
    label="Ngày"
    icon={Calendar}
    value={value === day() ? 'Hôm nay' : pretty(value)}
    onPress={() => pick(value, set)}
  />
);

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
  title?: string;
  value: string;
  set: (id: string) => void;
  none?: string;
}) {
  const [first] = useState(value);
  const items = data.wallets
    .filter(w => !w.kind || w.id === first)
    .map(w => ({
      value: w.id,
      title: w.name,
      look: walletMark(w),
      detail: money(balance(data, w)),
    }));
  const choices = none
    ? [...items, { value: '', title: none, button: true }]
    : items;
  return (
    <SelectField
      label={label}
      icon={Wallet}
      value={data.wallets.find(w => w.id === value)?.name ?? none ?? 'Tiền mặt'}
      onPress={
        choices.length > 1
          ? () => choose({ title, value, items: choices, set })
          : undefined
      }
    />
  );
}
